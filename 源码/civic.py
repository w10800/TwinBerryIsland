"""双莓岛 · 住户账户、虚拟货币与共享地块。使用 Python 3 标准库。"""
from collections import defaultdict, deque
from contextlib import contextmanager
from pathlib import Path

import hashlib
import hmac
import json
import math
import os
import re
import secrets
import sqlite3
import sys
import threading
import time
import unicodedata


KDF_ROUNDS = 600_000
MAX_BALANCE = 1_000_000_000
SESSION_LIFETIME = 12 * 3600
IDLE_LIMIT = 2 * 3600
MAX_SESSIONS = 128
RATES = (0, .25, .5, 1, 2, 5, 10, 30)
PLOT = re.compile(r"([ABC])0[1-8]\Z")
LOGIN = re.compile(r"[A-Za-z0-9_\-\u3400-\u9fff]{2,16}\Z")
CLIENT = re.compile(r"[a-f0-9]{32}\Z")
TICKET = re.compile(r"[A-Za-z0-9_-]{12,72}\Z")
BLUEPRINT_BYTES = 65536
DESIGN_REQUEST_BYTES = BLUEPRINT_BYTES + 2048
SIGN_UNSAFE = re.compile(r"""[\x00-\x1f\x7f-\x9f\ud800-\udfff\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>"'&\x60]""")
FURNITURE_ID = re.compile(r"[A-Za-z0-9_-]{1,32}\Z")
FURNITURE = ("bed sofa table chair kitchen fridge lamp plant books tub counter shelf "
             "vat belt lathe crate tree farm pool bench media shade flowers stairs lift").split()
FOOD = ("jam", "juice", "cake", "meal")


def compact(obj):
    return json.dumps(obj, ensure_ascii=False, allow_nan=False, sort_keys=True, separators=(",", ":"))


def local_path():
    """Accounts and saves live outside both the Git checkout and the HTTP tree."""
    if os.environ.get("TWINBERRY_DATA"):
        return Path(os.environ["TWINBERRY_DATA"]).expanduser().resolve()
    if sys.platform == "darwin":
        parent = Path.home() / "Library" / "Application Support"
    elif sys.platform == "win32":
        parent = Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData" / "Local"))
    else:
        parent = Path(os.environ.get("XDG_DATA_HOME", Path.home() / ".local" / "share"))
    return parent / "TwinBerryIsland"


class Denied(Exception):
    def __init__(self, message, code="RULE"):
        super().__init__(message)
        self.message = message
        self.code = code


def require(condition, message, code="RULE"):
    if not condition:
        raise Denied(message, code)


def numeric(value):
    # Avoid coercion of booleans, nan, infinities and numeric strings.
    return (type(value) is int and abs(value) <= 2**53) or (
        type(value) is float and math.isfinite(value) and abs(value) <= 2**53
    )


def integer(value, low=1, high=MAX_BALANCE):
    require(type(value) is int and low <= value <= high,
            f"请输入 {low} 到 {high} 的整数。", "INPUT")
    return value


def string(value, size=64):
    require(isinstance(value, str) and 0 < len(value) <= size, "请检查输入内容。", "INPUT")
    return value


def lookup(data, key):
    key = string(key)
    require(key in data, "此项目暂不可用，请刷新后再试。", "UNKNOWN")
    return data[key]


def credentials(name, password):
    name = unicodedata.normalize("NFKC", string(name)).strip()
    require(LOGIN.fullmatch(name) and name != "游客", "用户名需用 2 至 16 个汉字、字母、数字、连字符或下划线。", "NAME")
    require(isinstance(password, str) and 8 <= len(password) <= 128 and password.strip(),
            "请设置 8 至 128 位游戏专用密码。", "PASSWORD")
    return name, password.encode("utf-8")


def derive(password, salt, rounds=KDF_ROUNDS):
    return hashlib.pbkdf2_hmac("sha256", password, salt, rounds, dklen=32)


def new_player(uid, cfg, now):
    start = cfg["start"]
    return {
        "id": uid, "name": "游客", "guest": True, "wear": "", "appearance": {},
        "cash": start["cash"], "bank": start["bank"],
        "terms": [], "interestCredit": 0,
        "energy": start["energy"], "hunger": start["hunger"],
        "inventory": start["inventory"].copy(), "luggage": {}, "postcards": [],
        "hotel": None, "home": "",
        "quests": {}, "cooldowns": {}, "position": None, "revision": 1,
        "ledger": [{"at": now, "label": "初到双莓岛", "delta": start["cash"],
                    "bankDelta": start["bank"], "cash": start["cash"], "bank": start["bank"]}],
        "_fed": now, "_rested": now,
    }


def new_world():
    return {"revision": 1, "plots": [], "rooms": [], "deeds": {}}


def validate_blueprint(bp):
    """Build9 v1. Only inert, bounded drawing primitives belong in a shared plot."""
    def check(ok, why="蓝图格式不正确，请检查后重新保存。"):
        require(ok, why, "BLUEPRINT")

    def fields(obj, names):
        check(isinstance(obj, dict) and obj.keys() == names)

    def index(n, high):
        return type(n) is int and 0 <= n <= high

    def grid(n, hi, step):
        return numeric(n) and -12 <= n <= hi and n % step == 0

    fields(bp, {"v", "name", "roof", "cells", "edges", "items"})
    check(type(bp["v"]) is int and bp["v"] == 1, "暂不支持此蓝图版本。")
    name = bp["name"]
    check(isinstance(name, str) and 1 <= len(name) <= 16 and name.strip()
          and not SIGN_UNSAFE.search(name), "招牌请用 1 至 16 个可见字符，避免特殊符号。")
    check(bp["roof"] in ("flat", "green", "tile", "none"))
    for key, limit in (("cells", 240), ("edges", 360), ("items", 100)):
        check(isinstance(bp[key], list) and len(bp[key]) <= limit, "蓝图条目不正确或超出数量上限。")
    check(bp["cells"] or bp["edges"] or bp["items"], "这是空白草稿，请先布置建筑或庭院。")
    cells, edges, identifiers = set(), set(), set()
    for c in bp["cells"]:
        fields(c, {"x", "z", "l", "mat"})
        x, z, level = c["x"], c["z"], c["l"]
        check(grid(x, 10, 2) and grid(z, 8, 2) and index(level, 2) and index(c["mat"], 4))
        check((x, z, level) not in cells, "同一格不能重复铺地板。")
        cells.add((x, z, level))
    check(all(not l or (x, z, l - 1) in cells for x, z, l in cells), "上层地板缺少下层支撑。")
    for e in bp["edges"]:
        fields(e, {"x", "z", "l", "axis", "type", "mat"})
        x, z, level, axis = e["x"], e["z"], e["l"], e["axis"]
        check(axis in ("x", "z") and e["type"] in ("wall", "door", "glass", "window", "rail"))
        check(grid(x, 10 if axis == "x" else 12, 2) and grid(z, 8 if axis == "z" else 10, 2)
              and index(level, 2) and index(e["mat"], 4))
        check((x, z, level, axis) not in edges, "同一个位置不能重复放置墙段。")
        edges.add((x, z, level, axis))
    for obj in bp["items"]:
        fields(obj, {"id", "type", "x", "z", "l", "q", "tint"})
        key = obj["id"]
        check(isinstance(key, str) and FURNITURE_ID.fullmatch(key) and key not in identifiers,
              "物件编号不正确或重复。")
        identifiers.add(key)
        check(obj["type"] in FURNITURE and grid(obj["x"], 12, .25) and grid(obj["z"], 10, .25)
              and index(obj["l"], 2) and index(obj["q"], 3) and index(obj["tint"], 0xffffff))
    check(len(compact(bp).encode("utf-8")) <= BLUEPRINT_BYTES, "蓝图超过 64 KiB，请精简后重试。")
    return bp


def has_fixture(plot, kind):
    return any(o["type"] == kind for o in (plot.get("blueprint") or {}).get("items", ()))


def shop_access(bp):
    """Flood the courtyard and floor grid from an outer ring. Doors are passable."""
    def cell(obj):
        return (min(10, 2 * math.floor(obj["x"] / 2)),
                min(8, 2 * math.floor(obj["z"] / 2)), obj["l"])

    private = min((o["l"] for o in bp["items"] if o["type"] == "bed" and o["l"]), default=3)
    upper = {(c["x"], c["z"], c["l"]) for c in bp["cells"] if 0 < c["l"] < private}
    barriers = {(e["x"], e["z"], e["l"], e["axis"]) for e in bp["edges"] if e["type"] != "door"}
    counters, shelves, links = set(), set(), defaultdict(list)
    for obj in bp["items"]:
        if obj["type"] == "counter":
            counters.add(cell(obj))
        elif obj["type"] == "shelf":
            shelves.add(cell(obj))
        elif obj["type"] == "lift":
            # A lift needs a second landing. Match actual public stops even
            # for staggered landings in a custom multi-storey shop.
            src = cell(obj)
            for other in bp["items"]:
                if other["type"] == "lift" and other["l"] != obj["l"]:
                    links[src].append(cell(other))
        elif obj["type"] == "stairs":
            low = cell(obj)
            x, z, level = low
            high = (x, z, level + 1)
            if high not in upper:
                # Build9 leaves two 2m holes above a 4m run. The high end
                # connects to the landing immediately beyond the opening.
                dx, dz = ((0, -1), (-1, 0), (0, 1), (1, 0))[obj["q"]]
                x = 2 * math.floor((obj["x"] + dx) / 2)
                z = 2 * math.floor((obj["z"] + dz) / 2)
                low = (x, z, level)
                high = (x + 2 * dx, z + 2 * dz, level + 1)
                edge = (max(x, high[0]), max(z, high[1]), level + 1, "z" if dx else "x")
                if edge in barriers:
                    continue
            if high in upper and -12 <= low[0] <= 10 and -12 <= low[1] <= 8:
                links[low].append(high)
                links[high].append(low)
    if not counters or not shelves:
        return False
    queue = [(-14, -14, 0)]
    seen = set(queue)

    def visit(x, z, level):
        key = (x, z, level)
        if key in seen or (level and key not in upper):
            return
        if -14 <= x <= 12 and -14 <= z <= 10:
            queue.append(key)
            seen.add(key)

    for x, z, level in queue:
        for dx, dz in ((2, 0), (-2, 0), (0, 2), (0, -2)):
            edge = (x + max(dx, 0), z + max(dz, 0), level, "z" if dx else "x")
            if edge not in barriers:
                visit(x + dx, z + dz, level)
        for dest in links.get((x, z, level), ()):
            visit(*dest)
    return bool(seen & counters and seen & shelves)


def update_facilities(plot, now):
    """Derive business capabilities only at build, migration and design commit."""
    bp = plot["blueprint"]
    if plot["kind"] == "shop":
        opened = bp is None or shop_access(bp)
        if opened and plot.get("shopOpen") is False:
            plot["opened"] = now  # no catch-up sales for closed hours
        plot["shopOpen"] = opened
        plot["accessVersion"] = 2
    elif plot["kind"] == "factory":
        types = {obj["type"] for obj in bp["items"]} if bp else set()
        plot["canFood"] = bp is None or bool(types & {"vat", "belt"})
        plot["canGoods"] = bp is None or bool(types & {"lathe", "belt"})


def sell_interval(plot):
    return max(20, 60 // plot["level"])


def appearance(raw, cfg, strict=False):
    """Keep only known option IDs. Missing slots use that model's defaults."""
    if not isinstance(raw, dict):
        require(not strict, "请重新选择人物外观。", "APPEARANCE")
        return {}
    fields = cfg["appearance"]
    chosen = {k: v for k, v in raw.items() if k in fields and isinstance(v, str) and v in fields[k]}
    require(not strict or len(chosen) == len(raw), "有一项外观已不可用，请重新选择。", "APPEARANCE")
    return chosen


def advance(world, p, now, cfg):
    # Older saves predate the luggage desk and postcard album.
    p.setdefault("wear", "")
    p["appearance"] = appearance(p.get("appearance"), cfg)
    p.setdefault("luggage", {})
    p.setdefault("postcards", [])
    world.setdefault("deeds", {})
    p.setdefault("terms", [])
    p.setdefault("interestCredit", 0)
    # Wall time drives the economy. Moving the sky clock cannot accelerate a job.
    for key, last, step in [("energy", "_rested", 75), ("hunger", "_fed", 48)]:
        elapsed = max(0, now - p[last])
        if elapsed >= step:
            # Keep the first minutes back on the island comfortable.
            p[key] = max(0, p[key] - min(900, elapsed) // step)
            p[last] = now - elapsed % step
    world["rooms"] = [r for r in world["rooms"] if r["until"] > now]
    if p["hotel"] and p["hotel"]["until"] <= now:
        p["hotel"] = None
    for v in world["plots"]:
        # Legacy V9 plots keep their original appearance and trading state.
        v.setdefault("blueprint", None)
        v.setdefault("designRev", 0)
        v.setdefault("editor", None)
        v.setdefault("editorName", "")
        if ((v["kind"] == "shop" and (v.get("accessVersion") != 2 or "shopOpen" not in v))
                or (v["kind"] == "factory" and not {"canFood", "canGoods"} <= v.keys())):
            update_facilities(v, now)
        if v["kind"] != "shop" or not v["shopOpen"] or not v["stock"]:
            continue
        item = cfg["items"].get(v["product"])
        if not item or v["price"] > item["price"]:
            continue
        seconds = sell_interval(v)
        n = min(v["stock"], max(0, now - v["opened"]) // seconds)
        if n and v["earnings"] + n * v["price"] <= MAX_BALANCE:
            v["opened"] += n * seconds
            v["stock"] -= n
            v["earnings"] += n * v["price"]
            v["sold"] += n


def held(p):
    return sum(t["amount"] for t in p["terms"])


def bank_room(p):
    # Reserve room for every principal and every funded coin of interest.
    return MAX_BALANCE - p["bank"] - sum(t["amount"] + t["interest"] for t in p["terms"])


def fund_terms(p, now, policy, spent=0):
    # A share of NPC purchases can return as interest. No income from
    # recycling deposits, player trades, transfers, or closing a term early.
    unit = policy["spendPerCoin"]
    p["interestCredit"] = min(MAX_BALANCE * unit, p["interestCredit"] + spent)
    for t in p["terms"]:
        if t["opened"] <= now < t["until"]:
            n = min(t["ceiling"] - t["interest"], p["interestCredit"] // unit, max(0, bank_room(p)))
            t["interest"] += n
            p["interestCredit"] -= n * unit


def record_money(p, now, label, cash, bank, fixed):
    delta, change, saving = p["cash"] - cash, p["bank"] - bank, held(p) - fixed
    if delta or change or saving:
        p["ledger"].insert(0, {"at": now, "label": label, "delta": delta, "bankDelta": change,
                               "fixedDelta": saving, "cash": p["cash"], "bank": p["bank"], "fixed": held(p)})
        del p["ledger"][80:]
    p["revision"] += 1
    return {"message": label + ("　" + ("+" if delta > 0 else "") + str(delta) if delta else ""),
            "delta": delta, "bankDelta": change, "fixedDelta": saving}


def transact(world, p, action, args, now, cfg, find_resident=None, companion=None):
    """Apply one validated request to a copy. The caller atomically commits it."""
    require(isinstance(args, dict), "请检查输入内容。", "INPUT")
    item, plot_id = args.get("item"), args.get("id")
    plots, items, limits = world["plots"], cfg["items"], cfg["limits"]
    cash_before, bank_before, fixed_before = p["cash"], p["bank"], held(p)
    policy = cfg["wealth"]

    def qty():
        return integer(args.get("qty", 1), 1, limits["order"])

    def money(delta, bank=0):
        require(p["cash"] + delta >= 0, "钱包余额不足，可取款或先去完成委托。", "CASH")
        require(p["bank"] + bank >= 0, "存款不足。", "BANK")
        require(p["cash"] + delta <= MAX_BALANCE and bank <= bank_room(p),
                "账户额度已满。", "LIMIT")
        p["cash"] += delta
        p["bank"] += bank

    def put(key, n):
        info = lookup(items, key)
        bag = p["inventory"]
        require(bag.get(key, 0) + n >= 0, "缺少" + info["name"] + "。", "MATERIAL")
        require(sum(bag.values()) + n <= limits["inventory"], "背包已满，请整理后再试。", "CAPACITY")
        bag[key] = bag.get(key, 0) + n
        if not bag[key]:
            del bag[key]
            if p.get("wear") == key:
                p["wear"] = ""

    def bundles(spec):
        for key, n in spec.get("need", {}).items():
            put(key, -n)
        for key, n in spec.get("give", {}).items():
            put(key, n)

    def recover(energy, hunger):
        for key, d in [("energy", energy), ("hunger", hunger)]:
            require(p[key] + d >= 0, "先休息或补充食物再出发。", "NEEDS")
            p[key] = min(100, p[key] + d)

    def mine(kind=None, allow_visit=False):
        key = string(plot_id)
        v = next((r for r in plots if r["id"] == key), None)
        require(v and (not kind or v["kind"] == kind), "这处建筑目前不可用。", "PLOT")
        require(allow_visit or v["owner"] == p["id"], "只有地块主人可以进行此操作。", "OWNER")
        return v

    def shared():
        v = mine(allow_visit=True)
        require(p["id"] in (v["owner"], v.get("editor")), "需要地块主人授权才能使用。", "OWNER")
        return v

    if p["guest"] and action in ("build", "upgrade", "demolish", "redecorate",
                                "editor", "design", "cook",
                                "stock", "unstock", "settle", "trade", "produce", "collect"):
        raise Denied("请先注册或登录，才能使用共享地块与玩家商店。", "REGISTER")

    if action in ("termOpen", "termRedeem", "transfer", "buyResidence", "returnResidence", "lockResidence") or (
            action in ("deposit", "withdraw") and "revision" in args):
        require(integer(args.get("revision"), 1, 2**53 - 1) == p["revision"],
                "账户已更新，请核对后再确认。", "STALE")

    if action in ("buyResidence", "returnResidence", "lockResidence"):
        require(not p["guest"], "请先注册或登录岛民账户。", "REGISTER")
        price, title = lookup(cfg["apartments"], plot_id)
        deeds = world.setdefault("deeds", {})
        record = deeds.get(plot_id)
        if action == "buyResidence":
            require(set(args) == {"id", "revision"}, "购房价格由房源目录确定。", "INPUT")
            require(record is None, "这套房已经售出，请重新选房。", "OCCUPIED")
            paid = min(p["cash"], price)
            money(-paid, paid-price)
            deeds[plot_id] = {"owner": p["id"], "price": price, "at": now,
                              "private": False, "_wallet": paid}
            label = "购房 · " + title
        else:
            require(record and record["owner"] == p["id"], "只有住户可以操作这套房。", "OWNER")
            if action == "returnResidence":
                require(set(args) == {"id", "revision"}, "请先确认房源。", "INPUT")
                paid = record.get("_wallet")
                require(type(paid) is int and 0 <= paid <= record["price"], "付款记录不完整，房产已保留。", "RECORD")
                money(paid, record["price"]-paid)
                del deeds[plot_id]
                label = "退房 · " + title
            else:
                require(type(args.get("private")) is bool, "请指定开放状态。", "INPUT")
                record["private"] = args["private"]
                label = ("暂不接待" if record["private"] else "开放参观") + " · " + title
    elif action in ("deposit", "withdraw"):
        amount = integer(args.get("amount"))
        bank = amount if action == "deposit" else -amount
        money(-bank, bank)
        label = "存款" if bank > 0 else "取款"
    elif action == "termOpen":
        plan = lookup(policy["plans"], args.get("plan"))
        amount = integer(args.get("amount"), policy["minimum"])
        require(len(p["terms"]) < policy["maxTerms"], "请先取回一笔定存。", "LIMIT")
        money(0, -amount)
        p["terms"].append({"id": p["revision"], "plan": args["plan"], "amount": amount,
                           "opened": now, "until": now + plan["seconds"], "interest": 0,
                           "ceiling": min(policy["maxBonus"], amount * plan["percent"] // 100)})
        fund_terms(p, now, policy)
        label = "转入定存 · " + plan["name"]
    elif action == "termRedeem":
        key = integer(plot_id, 1, 2**53 - 1)
        term = next((t for t in p["terms"] if t["id"] == key), None)
        require(term is not None, "这笔定存已取回或不存在。", "TERM")
        mature = now >= term["until"]
        require(mature or args.get("early") is True, "尚未到期，提前支取将放弃利息。", "EARLY")
        p["terms"].remove(term)
        interest = term["interest"] if mature else 0
        money(0, term["amount"] + interest)
        if not mature:
            fund_terms(p, now, policy, term["interest"] * policy["spendPerCoin"])
        label = ("到期支取 · 利息 +" + str(interest)) if mature else "提前支取 · 仅本金"
    elif action == "transfer":
        require(not p["guest"], "转账需要双方登录岛民账户。", "REGISTER")
        amount = integer(args.get("amount"))
        target = integer(args.get("to"), 1, 2**53 - 1)
        require(companion and not companion["guest"] and p["id"] != target == companion["id"]
                and args.get("name") == companion["name"], "同伴已离线或变更，请重新核对收款人。", "PEER")
        before = companion["cash"]
        require(before + amount <= MAX_BALANCE, "同伴钱包额度不足，未转账。", "LIMIT")
        money(-amount)
        companion["cash"] += amount
        record_money(companion, now, f'转入 · {p["name"]} #{p["id"]}', before, companion["bank"], held(companion))
        label = f'转出 · {companion["name"]} #{target}'
    elif action in ("dress", "wear"):
        label = "换回原装"
        if item != "":
            info = lookup(items, item)
            require(info.get("cloth") and p["inventory"].get(item, 0) > 0,
                    "请先把这件衣服放进背包。", "OUTFIT")
            label = "换上 · " + info["name"]
        if action == "dress":
            p["appearance"] = appearance(args.get("appearance"), cfg, strict=True)
            label = "已保存人物与穿搭"
        p["wear"] = item
    elif action in ("buy", "sell", "use"):
        info = lookup(items, item)
        n = qty()
        if action == "buy":
            money(-info["price"] * n)
            put(item, n)
            label = "购入"
        elif action == "sell":
            put(item, -n)
            money(info["sell"] * n)
            label = "出售"
        else:
            e, h = info.get("energy", 0), info.get("hunger", 0)
            require(e or h, "此物品适合收藏、加工或在商店出售。")
            put(item, -n)
            recover(e * n, h * n)
            label = "使用"
        label += " · " + info["name"] + " × " + str(n)
    elif action in ("stash", "reclaim") or (action == "service" and plot_id == "luggage"):
        if action == "service" and item is None:
            label = "请先选择需要寄存的物品。"
        else:
            info = lookup(items, item)
            n = qty()
            locker = p["luggage"]
            stored = locker.get(item, 0)
            if action == "reclaim":
                require(stored >= n, "寄存的" + info["name"] + "数量不足。", "MATERIAL")
                put(item, n)
                if stored == n:
                    del locker[item]
                else:
                    locker[item] = stored - n
                label = "取回行李"
            else:
                require(stored + n <= MAX_BALANCE, "此类行李已达到寄存上限。", "CAPACITY")
                put(item, -n)
                money(-cfg["services"]["luggage"]["price"])
                locker[item] = stored + n
                label = "寄存行李"
            label += " · " + info["name"] + " × " + str(n)
    elif action == "service":
        s = lookup(cfg["services"], plot_id)
        if plot_id == "post":
            note = args.get("text", "")
            require(isinstance(note, str) and len(note) <= 60, "明信片最多可写 60 个字。", "INPUT")
        money(-s["price"])
        bundles(s)
        recover(s.get("energy", 0), s.get("hunger", 0))
        if plot_id == "post":
            p["postcards"].insert(0, {"at": now, "text": note.strip()})
            del p["postcards"][12:]
        label = s["name"]
    elif action == "job":
        j = lookup(cfg["jobs"], plot_id)
        remaining = p["cooldowns"].get(plot_id, 0) - now
        require(remaining <= 0, f"请在 {remaining} 秒后再接这项委托。", "COOLDOWN")
        recover(-j.get("energy", 0), -j.get("hunger", 0))
        bundles(j)
        money(j["reward"])
        p["cooldowns"][plot_id] = now + j["seconds"]
        p["quests"][plot_id] = p["quests"].get(plot_id, 0) + 1
        label = "完成 · " + j["name"]
    elif action == "checkin":
        hotel = lookup(cfg["hotels"], plot_id)
        room = string(args.get("room"))
        require(room in hotel["rooms"], "这间客房不存在。", "ROOM")
        require(not p["hotel"], "请先退还现有房卡。", "ROOM")
        require(not any(a["id"] == plot_id and a["room"] == room for a in world["rooms"]),
                "这间客房已经有人入住，请换一间。", "OCCUPIED")
        money(-hotel["price"])
        p["hotel"] = {"id": plot_id, "room": room, "until": now + hotel["seconds"]}
        world["rooms"].append({**p["hotel"], "_owner": p["id"]})
        label = "入住 · " + hotel["name"] + " " + hotel.get("numbers", hotel["rooms"])[int(room) - 1] + " 室"
    elif action == "checkout":
        require(p["hotel"], "当前没有房卡。", "ROOM")
        label = "退房 · " + cfg["hotels"][p["hotel"]["id"]]["name"]
        world["rooms"] = [r for r in world["rooms"] if r["_owner"] != p["id"]]
        p["hotel"] = None
    elif action == "rest":
        key = string(plot_id)
        if p["hotel"] and key == p["hotel"]["id"]:
            label = "客房休息"
            recover(100, 22)
        elif key in cfg.get("apartments", {}):
            require(world.get("deeds", {}).get(key, {}).get("owner") == p["id"], "需要自己的家门钥匙。", "OWNER")
            label = "回家休息"
            recover(80, 8)
        else:
            v = shared()
            require(v["kind"] in ("house", "shop"), "这里没有可休息的住所。", "PLOT")
            require(v["kind"] == "house" or has_fixture(v, "bed"), "商铺需要先放置床位。", "FACILITY")
            recover(70 + v["level"] * 10, v["level"] * 8)
            label = "回家休息"
    elif action == "cook":
        v = shared()
        furnished = v["kind"] == "house" and v["blueprint"] is None
        require(v["kind"] in ("house", "shop") and (furnished or has_fixture(v, "kitchen")),
                "请先在住宅或商铺里放置厨房。", "FACILITY")
        require(item in FOOD, "请选择可在厨房制作的餐饮。", "RECIPE")
        rec = lookup(cfg["recipes"], item)
        money(-rec["fee"])
        bundles(rec)
        put(item, rec["qty"])
        label = "烹饪 · " + items[item]["name"] + " × " + str(rec["qty"])
    elif action == "build":
        kind = args.get("kind")
        spec = lookup(cfg["build"], kind)
        match = PLOT.fullmatch(string(plot_id))
        style = integer(args.get("style", 0), 0, 2)
        require(match and match[1] == spec["prefix"], "请在对应规划区选择地块。", "PLOT")
        require(not any(v["id"] == plot_id for v in plots), "这块地已经有人建设。", "OCCUPIED")
        owned = sum(v["owner"] == p["id"] and v["kind"] == kind for v in plots)
        require(owned < limits[kind + "Plots"], "已达到此类地块的持有上限。", "LIMIT")
        bp = args.get("blueprint")
        if bp is not None:
            validate_blueprint(bp)
        rev = world.get("_nextDesign", {}).get(plot_id, 0) + int(bp is not None)
        money(-spec["price"])
        plots.append({"id": plot_id, "kind": kind, "owner": p["id"], "name": p["name"],
                      "blueprint": bp, "designRev": rev, "editor": None, "editorName": "",
                      "level": 1, "style": style, "stock": 0, "product": "", "price": 0,
                      "earnings": 0, "batch": None, "sold": 0, "opened": now})
        update_facilities(plots[-1], now)
        if kind == "house":
            p["home"] = plot_id
        label = "新建" + spec["name"] + " · " + plot_id
    elif action == "editor":
        v = mine()
        require("editor" in args, "请指定协作岛民，或选择收回权限。", "EDITOR")
        target = args["editor"]
        if target is None:
            v.update(editor=None, editorName="")
            label = "已收回协作权限"
        else:
            resident = find_resident(target) if find_resident else None
            require(resident and resident[0] != p["id"], "请指定另一名已注册的岛民。", "EDITOR")
            v.update(editor=resident[0], editorName=resident[1])
            label = "已授权协作 · " + resident[1]
    elif action == "design":
        v = shared()
        expected = integer(args.get("designRev"), 0, 2**53 - 2)
        require(expected == v["designRev"], "设计已更新，请保留草稿并重新读取地块。", "CONFLICT")
        v["blueprint"] = validate_blueprint(args.get("blueprint"))
        v["designRev"] += 1
        update_facilities(v, now)
        label = "设计已保存 · " + plot_id
    elif action in ("redecorate", "upgrade", "demolish"):
        v = mine()
        spec = cfg["build"][v["kind"]]
        # The approval describes one exact configuration and quoted cost.
        # Never charge a stale quote after a co-owner remodel or a rebuild.
        if "quote" in args:
            quote = args["quote"]
            fields = ("owner", "level", "style", "designRev")
            require(isinstance(quote, dict) and all(type(quote.get(k)) is int and quote[k] == v[k] for k in fields),
                    "地块有变化，请返回核对当前设计和费用。", "CONFLICT")
        if action == "upgrade":
            require(v["level"] < spec["maxLevel"], "已升到最高等级。")
            money(-spec["upgrade"] * v["level"])
            v["level"] += 1
            v["designRev"] += 1
            v["opened"] = now
            label = "升级"
        elif action == "redecorate":
            require(v["blueprint"] is None, "自定义建筑请在设计器中直接换材质。", "CONFLICT")
            style = integer(args.get("style"), 0, 2)
            require(style != v["style"], "已在使用这个外观。")
            money(-spec["redecorate"])
            v["style"] = style
            v["designRev"] += 1
            label = "换装"
        else:
            require(not v["batch"] and not v["earnings"] and not v["stock"],
                    "请先收取成品、取回货物并结清营业款。", "BUSY")
            money(spec["price"] // 2)
            # A draft opened on this plot must not overwrite a later rebuild.
            world.setdefault("_nextDesign", {})[plot_id] = v["designRev"] + 1
            plots.remove(v)
            if p["home"] == plot_id:
                p["home"] = ""
            label = "退还地块"
        label += " · " + plot_id
    elif action == "produce":
        v = mine("factory")
        rec = lookup(cfg["recipes"], item)
        require(not v["batch"], "上一批商品尚未收取。", "BUSY")
        require(v["canFood" if item in FOOD else "canGoods"],
                "食品加工需要加工缸或传送带。" if item in FOOD else "工艺品需要车床或传送带。", "FACILITY")
        money(-rec["fee"])
        bundles(rec)
        seconds = math.ceil(rec["seconds"] / (1 + .5 * (v["level"] - 1)))
        v["batch"] = {"item": item, "qty": rec["qty"], "until": now + seconds}
        label = "开工 · " + items[item]["name"]
    elif action == "collect":
        v = mine("factory")
        batch = v["batch"]
        require(batch, "没有正在生产的商品。", "EMPTY")
        require(batch["until"] <= now, "本批商品还没完工。", "WAIT")
        put(batch["item"], batch["qty"])
        label = "收取 · " + items[batch["item"]]["name"] + " × " + str(batch["qty"])
        v["batch"] = None
    elif action in ("stock", "unstock"):
        v = mine("shop")
        n = qty()
        if action == "stock":
            info = lookup(items, item)
            price = integer(args.get("price"), 1, limits["price"])
            require(not v["stock"] or v["product"] == item, "请先下架原有商品。", "STOCK")
            require(v["stock"] + n <= v["level"] * limits["order"], "货架容量不足。", "CAPACITY")
            put(item, -n)
            if not v["stock"] or v["price"] != price:
                v["opened"] = now
            v["stock"] += n
            v["price"] = price
            v["product"] = item
            label = "上架 · " + info["name"]
        else:
            require(v["stock"] >= n, "库存不足。", "STOCK")
            put(v["product"], n)
            v["stock"] -= n
            label = "下架 · " + items[v["product"]]["name"]
        label += " × " + str(n)
    elif action == "trade":
        v = mine("shop", True)
        require(v["owner"] != p["id"], "自己的商品可直接下架。", "OWNER")
        require(v["shopOpen"], "商铺暂停营业，请检查收银台、货架和通道。", "CLOSED")
        n = qty()
        price = integer(args.get("price"), 1, limits["price"])
        require(v["stock"] >= n, "商品已经售罄或库存不足。", "STOCK")
        require(price == v["price"] and (item is None or item == v["product"]),
                "商品或价格已更改，请刷新。", "CHANGED")
        require(v["earnings"] + n * price <= MAX_BALANCE, "店主需要先结算。", "LIMIT")
        money(-n * price)
        put(v["product"], n)
        v["stock"] -= n
        v["earnings"] += n * price
        v["sold"] += n
        label = plot_id + " · " + items[v["product"]]["name"] + " × " + str(n)
    elif action == "settle":
        v = mine("shop")
        require(v["earnings"] > 0, "暂时没有待结算的营业款。", "EMPTY")
        money(v["earnings"])
        v["earnings"] = 0
        label = "收取营业款 · " + plot_id
    else:
        raise Denied("未知操作。", "UNKNOWN")

    if action in ("buy", "service", "checkin", "stash") and cash_before > p["cash"]:
        fund_terms(p, now, policy, cash_before - p["cash"])
    result = record_money(p, now, label, cash_before, bank_before, fixed_before)
    if action in ("buyResidence", "returnResidence"):
        result["message"] = label + "　" + format(result["delta"] + result["bankDelta"], "+d")
    return result


def set_position(p, pos):
    require(isinstance(pos, dict), "无法记录这个位置。", "POSITION")
    plain = {}
    for key, low, high in (("x", -9700, 9700), ("y", -100, 1220), ("z", -9700, 3550),
                           ("yaw", -100000, 100000), ("pitch", -1.58, 1.58)):
        x = pos.get(key, 0)
        require(numeric(x) and low <= x <= high, "请在岛内地面记录位置。", "POSITION")
        plain[key] = round(x, 4)
    p["position"] = plain
    p["revision"] += 1
    return {"message": "已经记下你的位置。"}


def public_dict(data):
    return {k: v for k, v in data.items() if not k.startswith("_")}


def world_header(world):
    # Drawings are replaced in full and identified by designRev. Don't encode
    # every drawing twice when only checking for changes to world metadata.
    return compact({**world, "plots": [{k: x for k, x in v.items() if k != "blueprint"}
                                       for v in world["plots"]]})


def public_plots(plots, known):
    # Only opt-in clients may reuse a drawing. Metadata always comes from
    # this transaction, even for an unchanged drawing or a replayed request.
    if not isinstance(known, dict):
        return plots
    result = []
    for v in plots:
        rev = known.get(v["id"])
        if v["blueprint"] is not None and type(rev) is int and rev == v["designRev"]:
            v = {k: x for k, x in v.items() if k != "blueprint"}
        result.append(v)
    return result


class WorldClock:
    """A monotonic sky clock, shared by the two seats of this room."""
    def __init__(self):
        self.anchor = time.monotonic()
        self.total = 540.
        self.rate = 1.
        self.revision = 0
        self._lock = threading.Lock()

    def packet(self, operation=None):
        with self._lock:
            now = time.monotonic()
            total = self.total + (now - self.anchor) * self.rate
            if isinstance(operation, dict):
                valid = False
                m, rate = operation.get("minutes"), operation.get("rate")
                if numeric(m) and 0 <= m < 1440:
                    total = 1440 * int(total // 1440) + m
                    valid = True
                if numeric(rate) and rate in RATES:
                    self.rate = float(rate)
                    valid = True
                if valid:
                    self.total = total
                    self.anchor = now
                    self.revision += 1
            return {"day": 1 + int(total // 1440), "minutes": round(total % 1440, 5) % 1440,
                    "rate": self.rate, "revision": self.revision, "at": round(time.time(), 3)}



class Accounts:
    """One SQLite save per host, isolated sessions for the tabs in one room."""
    def __init__(self, catalog, folder=None, timestamp=time.time):
        self.cfg = catalog
        self.timestamp = timestamp
        self.lock = threading.RLock()
        self.guards = defaultdict(deque)
        self.sessions = {}
        self.seat_keys = {}
        self.live_pair = None
        self.crypto_slots = threading.BoundedSemaphore(2)
        self.clock = WorldClock()
        root = folder if folder is not None else local_path()
        root.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.path = root / "twinberry-v9.sqlite3"
        # Create with owner-only permissions before SQLite prepares a journal.
        if not self.path.exists():
            try:
                fd = os.open(self.path, os.O_WRONLY | os.O_EXCL | os.O_CREAT, 0o600)
            except FileExistsError:
                pass
            else:
                os.close(fd)
        if self.path.is_symlink():
            raise OSError("存档路径不能指向符号链接。")
        with self.transaction() as db:
            db.execute("""CREATE TABLE IF NOT EXISTS citizen(
                id INTEGER PRIMARY KEY AUTOINCREMENT, login TEXT UNIQUE,
                salt BLOB, verifier BLOB, rounds INTEGER,
                payload TEXT NOT NULL, touched INTEGER NOT NULL)""")
            db.execute("""CREATE TABLE IF NOT EXISTS island(
                id INTEGER PRIMARY KEY CHECK(id=1), payload TEXT NOT NULL)""")
            db.execute("""CREATE TABLE IF NOT EXISTS receipt(
                uid INTEGER REFERENCES citizen(id) ON DELETE CASCADE,
                ticket TEXT NOT NULL, operation TEXT NOT NULL, result TEXT NOT NULL,
                saved INTEGER NOT NULL, PRIMARY KEY(uid,ticket))""")
            db.execute("INSERT OR IGNORE INTO island(id,payload) VALUES(1,?)",
                       (compact(new_world()),))
            self.revision = self.get_world(db)["revision"]
            # An unclaimed guest account can never own a shared building.
            db.execute("DELETE FROM citizen WHERE login IS NULL AND touched < ?",
                       (int(self.timestamp()) - SESSION_LIFETIME * 3,))

    @contextmanager
    def transaction(self):
        db = sqlite3.connect(str(self.path), timeout=6, isolation_level=None)
        try:
            db.execute("PRAGMA foreign_keys=ON")
            db.execute("BEGIN IMMEDIATE")
            yield db
            db.commit()
        except BaseException:
            db.rollback()
            raise
        finally:
            db.close()

    @staticmethod
    def get_world(db):
        return json.loads(db.execute("SELECT payload FROM island WHERE id=1").fetchone()[0])

    @staticmethod
    def get_profile(db, uid):
        row = db.execute("SELECT payload FROM citizen WHERE id=?", (uid,)).fetchone()
        require(row is not None, "请重新登录。", "SESSION")
        return json.loads(row[0])

    def commit(self, db, p, now):
        db.execute("UPDATE citizen SET payload=?, touched=? WHERE id=?",
                   (compact(p), now, p["id"]))

    def guest(self, db, now):
        uid = db.execute("INSERT INTO citizen(payload,touched) VALUES(?,?)", ("{}", now)).lastrowid
        p = new_player(uid, self.cfg, now)
        self.commit(db, p, now)
        return p

    def throttle(self, category, value, limit, seconds=60):
        with self.lock:
            current = time.monotonic()
            key = (category, value)
            if len(self.guards) > 1000:
                for k, t in list(self.guards.items()):
                    if not t or current - t[-1] > 600:
                        del self.guards[k]
            q = self.guards[key]
            while q and q[0] < current - seconds:
                q.popleft()
            require(len(q) < limit, "操作比较频繁，请稍候再试。", "RATE")
            q.append(current)

    def session(self, token, client, now, remove=False):
        with self.lock:
            for key, (_, _, issued, last) in list(self.sessions.items()):
                if now - issued >= SESSION_LIFETIME or now - last >= IDLE_LIMIT:
                    del self.sessions[key]
                    self.seat_keys.pop(key, None)
            data = self.sessions.get(token)
            if not data or data[1] != client:
                return None
            if remove:
                del self.sessions[token]
                self.seat_keys.pop(token, None)
            else:
                self.sessions[token] = (*data[:3], now)
            return data[0]

    def rotate(self, token, uid, client, now):
        with self.lock:
            self.session(token, client, now, True)
            if len(self.sessions) >= MAX_SESSIONS:
                oldest = min(self.sessions, key=lambda k: self.sessions[k][3])
                del self.sessions[oldest]
                self.seat_keys.pop(oldest, None)
            fresh = secrets.token_urlsafe(32)
            self.sessions[fresh] = (uid, client, now, now)
            self.seat_keys[fresh] = secrets.token_hex(16)
            return fresh

    def _password(self, payload, ip, registration):
        # Do not hold the world write lock during an expensive password hash.
        name, password = credentials(payload.get("name"), payload.get("password"))
        key = name.lower()
        self.throttle("auth", ip, 16)
        self.throttle("login", key, 10)
        require(self.crypto_slots.acquire(timeout=1), "账号服务忙，请稍候。", "BUSY")
        try:
            if registration:
                salt = secrets.token_bytes(16)
                return name, salt, derive(password, salt)
            with self.transaction() as db:
                row = db.execute("SELECT id,salt,verifier,rounds FROM citizen WHERE login=?",
                                 (key,)).fetchone()
            # Equal work for unknown usernames and incorrect passwords.
            salt, rounds = (row[1], row[3]) if row else (secrets.token_bytes(16), KDF_ROUNDS)
            actual = derive(password, salt, rounds)
            equal = hmac.compare_digest(actual, row[2] if row else bytes(32))
            require(row and equal, "用户名或密码不正确。", "LOGIN")
            return row[0]
        finally:
            self.crypto_slots.release()

    @staticmethod
    def find_resident(db, target):
        if type(target) is int and 0 < target < 2**53:
            row = db.execute("SELECT id,payload FROM citizen WHERE login IS NOT NULL AND id=?",
                             (target,)).fetchone()
        elif isinstance(target, str) and 0 < len(target) <= 64:
            login = unicodedata.normalize("NFKC", target).strip()
            if not LOGIN.fullmatch(login):
                return None
            row = db.execute("SELECT id,payload FROM citizen WHERE login=?", (login.lower(),)).fetchone()
        else:
            return None
        return (row[0], json.loads(row[1])["name"]) if row else None

    def peer(self, db, token, p):
        # Called under the accounts lock after session expiry/rotation.
        # A presence tag never authorizes a debit. Only the caller's
        # HttpOnly session can do that. Neither balances nor names use /sync.
        if p["guest"] or not self.live_pair:
            return None
        keys = self.live_pair()
        mine = self.seat_keys.get(token)
        if not keys or not mine or mine not in keys or keys[0] == keys[1]:
            return None
        other = keys[1] if keys[0] == mine else keys[0]
        for session, key in self.seat_keys.items():
            if key == other:
                uid = self.sessions[session][0]
                resident = self.find_resident(db, uid) if uid != p["id"] else None
                if resident:
                    return {"id": uid, "name": resident[1]}
        return None

    def apply(self, db, p, world, payload, now, token=""):
        ticket = string(payload.get("requestId"), 72)
        require(TICKET.fullmatch(ticket), "无效的请求编号。", "INPUT")
        action = string(payload.get("action"), 30)
        args = payload.get("args", {})
        require(isinstance(args, dict), "无效的参数。", "INPUT")
        # Nothing in this table is executable. Only the server-defined actions
        # above may update balances and inventory.
        drawing = action in ("design", "build") and "blueprint" in args
        try:
            data = compact([action, args]).encode()
        except (ValueError, TypeError, RecursionError, OverflowError):
            raise Denied("参数格式不正确。", "BLUEPRINT" if drawing else "INPUT") from None
        if drawing:
            require(len(data) <= DESIGN_REQUEST_BYTES, "蓝图过大，请精简后重试。", "BLUEPRINT")
        operation = hashlib.sha256(data).hexdigest()
        row = db.execute("SELECT operation,result FROM receipt WHERE uid=? AND ticket=?",
                         (p["id"], ticket)).fetchone()
        if row:
            require(row[0] == operation, "请求编号已被使用。", "REPLAY")
            return {**json.loads(row[1]), "replayed": True}
        # Receipt lookup precedes the presence check, so a lost reply can
        # be acknowledged even if either seat has reconnected or departed.
        peer = self.peer(db, token, p) if action == "transfer" else None
        other = self.get_profile(db, peer["id"]) if peer else None
        result = transact(world, p, action, args, now, self.cfg,
                          lambda target: self.find_resident(db, target), other)
        if other is not None:
            self.commit(db, other, now)
        db.execute("INSERT INTO receipt(uid,ticket,operation,result,saved) VALUES(?,?,?,?,?)",
                   (p["id"], ticket, operation, compact(result), now))
        return result

    def request(self, payload, token="", ip="local"):
        """Return (JSON-compatible response, replacement cookie token or None)."""
        require(isinstance(payload, dict), "请求格式错误。", "INPUT")
        client, op = string(payload.get("client")), string(payload.get("op"))
        require(CLIENT.fullmatch(client), "请刷新游戏页面。", "INPUT")
        now = int(self.timestamp())
        uid = self.session(token, client, now)
        if op not in ("init", "login", "logout", "register"):
            require(uid, "登录已过期，请重新登录。", "SESSION")
        if op == "register" and (token or payload.get("actor")):
            require(uid, "游客登录已过期，无法把旧进度转入新账号。", "SESSION")
            require(type(payload.get("actor")) is int and payload["actor"] == uid,
                    "当前游客已变更，请核对进度再注册。", "ACTOR")
        if op in ("login", "register"):
            credential = self._password(payload, ip, op == "register")
        if op in ("init", "register", "logout") and (not uid or op == "logout"):
            self.throttle("visitor", ip, 24)
        self.throttle("requests", ip, 1800)
        if op in ("act", "save"):
            self.throttle("post", uid, 350)

        assign = False
        result = {}
        with self.lock:
            if uid:
                require(self.session(token, client, now) == uid, "请重新登录。", "SESSION")
            with self.transaction() as db:
                world = self.get_world(db)
                prior = world_header(world)
                if op == "login":
                    if uid:
                        previous = self.get_profile(db, uid)
                        if previous["guest"]:
                            # A guest can never retrieve an abandoned session
                            # after login. Release its room, retaining any
                            # reservation already owned by the signed-in user.
                            world["rooms"] = [r for r in world["rooms"] if r["_owner"] != uid]
                            db.execute("DELETE FROM citizen WHERE id=? AND login IS NULL", (uid,))
                    p = self.get_profile(db, credential)
                    assign = True
                    result["message"] = "欢迎回来，" + p["name"] + "。"
                elif op in ("logout", "init", "register"):
                    if uid:
                        p = self.get_profile(db, uid)
                    if op == "logout" or not uid:
                        if uid and p["guest"]:
                            world["rooms"] = [r for r in world["rooms"] if r["_owner"] != uid]
                            db.execute("DELETE FROM citizen WHERE login IS NULL AND id=?", (uid,))
                        p = self.guest(db, now)
                        assign = True
                    if op == "register":
                        require(p["guest"], "请先退出当前账户，再注册新账户。", "SIGNED_IN")
                        name, salt, digest = credential
                        try:
                            db.execute("""UPDATE citizen SET login=?, salt=?, verifier=?, rounds=?
                                          WHERE id=? AND login IS NULL""",
                                       (name.lower(), salt, digest, KDF_ROUNDS, p["id"]))
                        except sqlite3.IntegrityError:
                            raise Denied("用户名已存在，请换一个。", "TAKEN") from None
                        p.update(name=name, guest=False, revision=p["revision"] + 1)
                        assign = True
                        result["message"] = "已创建岛民账户，游客进度已保留。"
                    elif op == "logout":
                        result["message"] = "已退出，现在以游客身份参观。"
                else:
                    p = self.get_profile(db, uid)
                previous_profile = compact(p)
                advance(world, p, now, self.cfg)
                if op in ("act", "save"):
                    require(type(payload.get("actor")) is int and payload.get("actor") == p["id"], "当前账户已更改，请刷新。", "ACTOR")
                    if op == "act":
                        result = self.apply(db, p, world, payload, now, token)
                    else:
                        result = set_position(p, payload.get("position"))
                elif op not in ("login", "logout", "register", "init", "state"):
                    raise Denied("未知请求。", "UNKNOWN")
                if op == "register" or previous_profile != compact(p):
                    self.commit(db, p, now)
                peer = None if assign else self.peer(db, token, p)
                transferred = op == "act" and payload.get("action") == "transfer" and not result.get("replayed")
                if transferred or prior != world_header(world):
                    world["revision"] += 1
                    db.execute("UPDATE island SET payload=? WHERE id=1", (compact(world),))
            self.revision = world["revision"]
            cookie = self.rotate(token, p["id"], client, now) if assign else None
            return {
                "ok": True, "message": "", **result,
                "serverTime": self.timestamp(), "revision": self.revision,
                "seatKey": "" if p["guest"] else self.seat_keys[cookie or token], "companion": peer,
                "profile": public_dict(p), "plots": public_plots(world["plots"], payload.get("knownDesigns")),
                "rooms": [public_dict(r) for r in world["rooms"]],
                "deeds": {k: public_dict(v) for k, v in world.get("deeds", {}).items()},
            }, cookie
