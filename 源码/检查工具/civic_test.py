"""Run V9 storage tests against a fresh, disposable SQLite file."""
import concurrent.futures
import importlib.util
import json
from pathlib import Path
import secrets
import tempfile
import threading
import unittest


here = Path(__file__).resolve().parent
src = here if (here / "civic.py").exists() else here.parent
spec = importlib.util.spec_from_file_location("twin_civic", src / "civic.py")
civic = importlib.util.module_from_spec(spec)
spec.loader.exec_module(civic)
cfg = json.loads((src / "civic.json").read_text(encoding="utf-8"))


def sample_design(name="海风小店"):
    """An accessible shop with a kitchen downstairs and a bedroom upstairs."""
    return {
        "v": 1, "name": name, "roof": "green",
        "cells": [{"x": x, "z": z, "l": level, "mat": level + 1}
                  for level in range(2) for x in range(-4, 4, 2) for z in range(-4, 4, 2)],
        "edges": [{"x": 0, "z": 4, "l": 0, "axis": "x", "type": "door", "mat": 3},
                  {"x": -4, "z": 0, "l": 1, "axis": "z", "type": "window", "mat": 4}],
        "items": [{"id": "k1", "type": "kitchen", "x": -2, "z": -2, "l": 0, "q": 0, "tint": 13545972},
                  {"id": "c1", "type": "counter", "x": 2, "z": 1, "l": 0, "q": 1, "tint": 1234567},
                  {"id": "b1", "type": "bed", "x": -1.25, "z": -1, "l": 1, "q": 2, "tint": 654321},
                  {"id": "s1", "type": "shelf", "x": -3, "z": 1, "l": 0, "q": 1, "tint": 432100}],
    }


class Island(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.epoch = 1_800_000_000
        self.svc = self.restart()
        self.clients = {}

    def restart(self):
        return civic.Accounts(cfg, Path(self.tmp.name), timestamp=lambda: self.epoch)

    def request(self, actor, op, **params):
        client = self.clients.setdefault(actor, {"name": secrets.token_hex(16), "token": "", "uid": 0})
        payload = {"op": op, "client": client["name"], "actor": client["uid"], **params}
        reply, fresh = self.svc.request(payload, client["token"], str(actor))
        self.assertTrue(reply["ok"])
        if fresh:
            client["token"] = fresh
        client["uid"] = reply["profile"]["id"]
        return reply

    def resident(self, actor):
        self.request(actor, "init")
        pwd = secrets.token_urlsafe(16)
        name = "冬青" + str(actor)
        return self.request(actor, "register", name=name, password=pwd), name, pwd

    def act(self, actor, action, key=None, **args):
        return self.request(actor, "act", action=action, args=args, requestId=key or secrets.token_hex(12))

    def state(self, actor):
        return self.request(actor, "state")

    def denied(self, code, action, *args, **kwargs):
        with self.assertRaises(civic.Denied) as err:
            action(*args, **kwargs)
        self.assertEqual(err.exception.code, code)

    def test_two_hotel_guests_and_checkout(self):
        for i in (1, 2):
            self.resident(i)
        a = self.act(1, "checkin", id="palm", room="3")
        self.assertEqual(a["profile"]["cash"], cfg["start"]["cash"] - cfg["hotels"]["palm"]["price"])
        self.assertEqual(set(self.state(2)["rooms"][0]), {"id", "room", "until"})
        self.denied("OCCUPIED", self.act, 2, "checkin", id="palm", room="3")
        self.denied("PLOT", self.act, 2, "rest", id="palm")
        self.assertEqual(self.act(1, "rest", id="palm")["profile"]["energy"], 100)
        self.act(1, "checkout")
        self.act(2, "checkin", id="palm", room="3")
        self.epoch += cfg["hotels"]["palm"]["seconds"] + 2
        self.assertIsNone(self.state(2)["profile"]["hotel"])
        self.assertFalse(self.state(1)["rooms"])
        self.act(1, "checkin", id="palm", room="3")
        self.act(2, "checkin", id="tide", room="3")
        self.denied("ROOM", self.act, 2, "checkin", id="tide", room="25")

    def test_login_restart_save_and_identity(self):
        p = self.request(1, "init")["profile"]
        # The currency held by a guest survives the upgrade to an account.
        result = self.act(1, "buy", item="water", qty=3)
        before = result["profile"]["cash"]
        self.assertLess(before, p["cash"])
        self.denied("REGISTER", self.act, 1, "build", id="A02", style=0, kind="house")
        r, user, secret = self.resident(1)
        self.assertEqual(r["profile"]["cash"], before)
        self.assertNotIn("verifier", str(r))
        self.assertNotIn("salt", str(r))
        self.assertNotIn(secret, str(r))
        self.assertNotIn(secret.encode(), self.svc.path.read_bytes())
        self.assertFalse(r["profile"]["guest"])
        self.assertEqual(r["profile"]["id"], p["id"])
        self.denied("TAKEN", self.request, 2, "register", name=user, password=secret)
        self.denied("NAME", self.request, 2, "register", name="名字<", password=secret)
        self.denied("PASSWORD", self.request, 2, "register", name=user, password="")
        self.denied("ACTOR", self.svc.request, {"client":self.clients[1]["name"],"op":"save","actor":999}, self.clients[1]["token"])
        for x, y, z in [(2700, 1.713, -15.776), (-6948, 84.73, -4094), (6192, 200.8, -1613)]:
            pos = {"x": x, "y": y, "z": z, "yaw": .1, "pitch": -.08}
            self.assertEqual(self.request(1, "save", position=pos)["profile"]["position"], pos)
        self.request(1, "save", position={"x": 1140, "y": 427.21, "z": -1405, "yaw": -1.5, "pitch": .36})
        for invalid in ({"x": 9701}, {"x": -9701}, {"z": 3551}, {"z": -9701}, {"y": 1221}):
            self.denied("POSITION", self.request, 1, "save", position=invalid)
        self.denied("POSITION", self.request, 1, "save", position={"x": float("inf")})
        self.act(1, "build", id="A01", style=2, kind="house")
        stale = self.clients[1]["token"]
        self.request(1, "logout")
        self.denied("SESSION", self.svc.request, {"op": "state", "client": self.clients[1]["name"]}, stale)
        self.denied("LOGIN", self.request, 1, "login", name=user, password=secret+"!")
        self.denied("LOGIN", self.request, 1, "login", name="不会存在", password=secret)
        self.svc = self.restart()
        self.denied("SESSION", self.request, 1, "state")
        restored = self.request(1, "login", name=user, password=secret)
        self.assertEqual(restored["profile"]["home"], "A01")
        self.assertEqual(restored["profile"]["position"]["y"], 427.21)
        self.assertEqual(restored["profile"]["position"]["z"], -1405)
        self.assertEqual(restored["plots"][0]["owner"], p["id"])
        self.assertEqual(restored["profile"]["cash"], before - cfg["build"]["house"]["price"])
        self.epoch += civic.IDLE_LIMIT
        self.denied("SESSION", self.request, 1, "state")

    def test_expired_guest_never_registers_over_fresh_identity(self):
        first = self.request(1, "init")["profile"]["id"]
        self.act(1, "stash", item="berry", qty=1)
        self.epoch += civic.IDLE_LIMIT + 1
        login = {"name": "鱼灯岛民", "password": secrets.token_urlsafe(12)}
        self.denied("SESSION", self.request, 1, "register", **login)
        self.denied("LOGIN", self.request, 2, "login", **login)
        self.request(1, "init")
        old = {"client": self.clients[1]["name"], "op": "register", "actor": first, **login}
        self.denied("ACTOR", self.svc.request, old, self.clients[1]["token"])
        self.assertNotEqual(self.request(1, "register", **login)["profile"]["id"], first)

    def test_no_sales_through_obsolete_shop_route(self):
        self.resident(1)
        bp = sample_design()
        bp["items"] = [s for s in bp["items"] if s["type"] != "shelf"]
        self.act(1, "build", id="B04", kind="shop", blueprint=bp)
        self.act(1, "stock", id="B04", item="berry", qty=2, price=8)
        with self.svc.transaction() as db:
            old = self.svc.get_world(db)
            old["plots"][0].pop("accessVersion", None)
            old["plots"][0]["shopOpen"] = True
            db.execute("UPDATE island SET payload=? WHERE id=1", (json.dumps(old),))
        self.epoch += 76
        plot = self.state(1)["plots"][0]
        self.assertFalse(plot["shopOpen"])
        self.assertEqual((plot["stock"], plot["sold"], plot["earnings"]), (2, 0, 0))
        self.assertEqual(plot["blueprint"], bp)

    def test_outfits_follow_inventory_and_account(self):
        _, name, password = self.resident(1)
        self.denied("OUTFIT", self.act, 1, "wear", item="water")
        self.denied("OUTFIT", self.act, 1, "wear", item="grove")
        self.act(1, "buy", item="grove", qty=2)
        worn = self.act(1, "wear", item="grove")
        self.assertEqual(worn["profile"]["wear"], "grove")
        self.assertEqual(worn["delta"], 0)
        self.svc = self.restart()
        self.assertEqual(self.request(1, "login", name=name, password=password)["profile"]["wear"], "grove")
        self.assertEqual(self.act(1, "sell", item="grove")["profile"]["wear"], "grove")
        self.assertEqual(self.act(1, "stash", item="grove")["profile"]["wear"], "")
        self.denied("OUTFIT", self.act, 1, "wear", item="grove")
        self.act(1, "reclaim", item="grove")
        self.act(1, "wear", item="grove")
        self.assertEqual(self.act(1, "wear", item="")["profile"]["wear"], "")
        self.assertEqual(self.act(1, "sell", item="grove")["profile"]["wear"], "")

    def test_character_wardrobe(self):
        first = self.request(1, "init")["profile"]
        look = {slot: list(options)[-1] for slot, options in cfg["appearance"].items()}
        self.assertEqual(first["appearance"], {})
        self.denied("OUTFIT", self.act, 1, "dress", item="orchid", appearance=look)
        self.assertEqual(self.state(1)["profile"]["appearance"], {})
        self.act(1, "buy", item="orchid")
        ticket = secrets.token_hex(12)
        saved = self.act(1, "dress", ticket, item="orchid", appearance=look)
        self.assertTrue(self.act(1, "dress", ticket, item="orchid", appearance=look)["replayed"])
        self.assertEqual(saved["delta"], 0)
        for arg in (None, 9, [], {"body": False}, {"wear": "breeze"}, {"tone": {}},
                    {"hair": "missing"}, {"face": "<img>"}, {"__proto__": "red"}):
            self.denied("APPEARANCE", self.act, 1, "dress", item="", appearance=arg)
        self.assertEqual(self.state(1)["profile"]["wear"], "orchid")
        pwd = secrets.token_urlsafe(16)
        self.request(1, "register", name="林笛", password=pwd)
        self.svc = self.restart()
        restored = self.request(1, "login", name="林笛", password=pwd)["profile"]
        self.assertEqual(restored["appearance"], look)
        self.assertEqual(restored["wear"], "orchid")
        self.assertEqual(self.request(2, "init")["profile"]["appearance"], {})
        stored = self.act(1, "stash", item="orchid")["profile"]
        self.assertEqual(stored["appearance"], look)
        self.assertEqual(stored["wear"], "")
        self.assertEqual(self.act(1, "dress", item="", appearance={})["profile"]["appearance"], {})

    def test_cash_and_idempotency(self):
        s = self.resident(1)[0]["profile"]
        for n in (False, 0, -7, 1.5, "7"):
            self.denied("INPUT", self.act, 1, "deposit", amount=n)
        self.denied("CASH", self.act, 1, "deposit", amount=s["cash"] + 1)
        self.denied("BANK", self.act, 1, "withdraw", amount=s["bank"] + 1)
        self.denied("UNKNOWN", self.act, 1, "receive", amount=99999)
        key = secrets.token_hex(8)
        first = self.act(1, "deposit", key, amount=210)
        again = self.act(1, "deposit", key, amount=210)
        self.assertTrue(again["replayed"])
        self.assertEqual(first["profile"], again["profile"])
        self.denied("REPLAY", self.act, 1, "withdraw", key, amount=210)
        result = self.act(1, "withdraw", amount=20)
        self.assertEqual(result["profile"]["cash"] + 190, s["cash"])
        self.assertEqual(result["profile"]["bank"] - 190, s["bank"])
        self.assertEqual(result["profile"]["ledger"][0]["bankDelta"], -20)
        self.denied("UNKNOWN", self.act, 1, "buy", item="constructor", qty=3)
        self.denied("INPUT", self.act, 1, "buy", item="water", qty=cfg["limits"]["order"] + 1)
        self.denied("MATERIAL", self.act, 1, "sell", item="water", qty=19)
        self.assertEqual(self.state(1)["profile"], result["profile"])

    def test_factory_to_trading_post(self):
        self.resident(1)
        self.resident(2)
        self.act(1, "build", id="B04", kind="shop")
        s = self.act(1, "build", id="C08", kind="factory", style=1)
        # Buildings without custom drawings retain all original capabilities.
        self.assertTrue(s["plots"][0]["shopOpen"])
        self.assertTrue(s["plots"][1]["canFood"])
        self.assertTrue(s["plots"][1]["canGoods"])
        self.assertEqual(self.state(2)["revision"], s["revision"])
        self.denied("OWNER", self.act, 2, "upgrade", id="B04")
        self.denied("OWNER", self.act, 2, "settle", id="B04")
        self.denied("OWNER", self.act, 2, "produce", id="C08", item="jam")
        self.denied("OWNER", self.act, 2, "demolish", id="C08")
        self.denied("MATERIAL", self.act, 1, "produce", id="C08", item="lamp")
        self.assertEqual(self.state(1)["profile"], s["profile"])
        result = self.act(1, "produce", id="C08", item="jam")
        factory = next(v for v in result["plots"] if v["id"] == "C08")
        self.assertEqual(factory["batch"]["qty"], cfg["recipes"]["jam"]["qty"])
        self.denied("WAIT", self.act, 1, "collect", id="C08")
        self.denied("BUSY", self.act, 1, "demolish", id="C08")
        self.epoch += cfg["recipes"]["jam"]["seconds"]
        self.act(1, "collect", id="C08")
        self.act(1, "stock", id="B04", item="jam", qty=1, price=53)
        self.denied("CHANGED", self.act, 2, "trade", id="B04", item="jam", qty=1, price=52)
        s1 = self.state(1)["profile"]
        s2 = self.state(2)["profile"]
        t = self.act(2, "trade", id="B04", item="jam", qty=1, price=53)
        self.assertEqual(t["profile"]["cash"], s2["cash"] - 53)
        self.assertEqual(t["profile"]["inventory"]["jam"], 1)
        self.denied("STOCK", self.act, 2, "trade", id="B04", item="jam", qty=1, price=53)
        self.denied("BUSY", self.act, 1, "demolish", id="B04")
        self.assertEqual(self.act(1, "settle", id="B04")["profile"]["cash"], s1["cash"] + 53)
        self.denied("EMPTY", self.act, 1, "settle", id="B04")
        self.act(1, "stock", id="B04", item="water", price=4, qty=2)
        self.epoch += 61
        self.assertEqual(self.act(1, "settle", id="B04")["delta"], 4)
        self.act(1, "unstock", id="B04", qty=1)
        self.act(1, "demolish", id="B04")

    def test_concurrent_reservations(self):
        for actor in (1,2):
            self.resident(actor)
        def claim(actor):
            try:
                return self.act(actor, "build", id="A02", kind="house")["profile"]["id"]
            except civic.Denied as e:
                self.assertEqual(e.code, "OCCUPIED")
                return None
        with concurrent.futures.ThreadPoolExecutor(2) as threads:
            owned = list(threads.map(claim, (1,2)))
        self.assertEqual(len([o for o in owned if o]), 1)
        owner = owned.index(None) ^ 1
        account = owner + 1
        self.denied("LIMIT", self.act, account, "build", id="A07", kind="house")
        self.denied("PLOT", self.act, account, "build", id="D01", kind="house")
        self.denied("PLOT", self.act, account, "build", id="B01", kind="house")
        design_rev = self.state(account)["plots"][0]["designRev"]
        self.act(account, "redecorate", id="A02", style=2)
        self.denied("CONFLICT", self.act, account, "design", id="A02", blueprint=sample_design(), designRev=design_rev)
        self.act(account, "upgrade", id="A02")
        self.act(account, "upgrade", id="A02")
        self.denied("RULE", self.act, account, "upgrade", id="A02")
        self.assertEqual(self.act(account,"rest",id="A02")["profile"]["energy"],100)

    def test_editor_identity_restart_and_revocation(self):
        owner, name, pwd = self.resident(1)
        partner, login, secret = self.resident(2)
        guest = self.request(3, "init")["profile"]["id"]
        initial = self.act(1, "build", id="A03", kind="house")
        rev = initial["plots"][0]["designRev"]
        draft = dict(id="A03", designRev=rev, blueprint=sample_design("山海小屋"))
        self.denied("OWNER", self.act, 2, "design", **draft)
        for target in (owner["profile"]["id"], name, guest, 999999, "无此岛民"):
            with self.subTest(target=target):
                self.denied("EDITOR", self.act, 1, "editor", id="A03", editor=target)
        self.assertEqual(self.state(1)["plots"], initial["plots"])
        granted = self.act(1, "editor", id="A03", editor=login)["plots"][0]
        self.assertEqual(granted["editor"], partner["profile"]["id"])
        self.assertEqual(granted["editorName"], login)
        self.assertEqual(granted["designRev"], rev)
        saved = self.act(2, "design", **draft)
        self.assertEqual(saved["plots"][0]["name"], name)
        self.assertEqual(saved["plots"][0]["blueprint"], draft["blueprint"])
        self.assertEqual(saved["plots"][0]["designRev"], rev + 1)
        self.assertEqual(saved["delta"], 0)
        self.svc = self.restart()
        for actor, user, password in ((2, login, secret), (1, name, pwd)):
            loaded = self.request(actor, "login", name=user, password=password)
            self.assertEqual(loaded["plots"], saved["plots"])

        # Reusing the partner's tab with another account cannot carry over rights.
        self.request(2, "logout")
        other = self.request(2, "register", name="2388", password=secrets.token_urlsafe(16))
        draft.update(designRev=rev + 1, blueprint=sample_design("新屋"))
        self.denied("OWNER", self.act, 2, "design", **draft)
        self.assertEqual(other["plots"], saved["plots"])
        self.request(3, "login", name=login, password=secret)
        self.act(3, "design", **draft)
        draft["designRev"] += 1
        draft["blueprint"] = sample_design("冬日新屋")
        replacement = self.act(1, "editor", id="A03", editor="2388")["plots"][0]
        self.assertEqual(replacement["editor"], other["profile"]["id"])
        self.denied("OWNER", self.act, 3, "design", **draft)
        self.act(2, "design", **draft)
        draft["designRev"] += 1
        revoked = self.act(1, "editor", id="A03", editor=None)["plots"][0]
        self.assertIsNone(revoked["editor"])
        self.assertEqual(revoked["editorName"], "")
        self.denied("OWNER", self.act, 2, "design", **draft)
        self.assertEqual(self.state(2)["plots"][0], revoked)

    def test_simultaneous_design_and_late_retry(self):
        self.resident(1)
        partner = self.resident(2)[0]["profile"]
        self.act(1, "build", id="A02", kind="house")
        shared = self.act(1, "editor", id="A02", editor=partner["id"])
        rev = shared["plots"][0]["designRev"]
        barrier = threading.Barrier(2, timeout=10)
        tickets = {actor: secrets.token_hex(16) for actor in (1, 2)}
        drafts = {actor: dict(id="A02", designRev=rev, blueprint=sample_design("方案" + str(actor)))
                  for actor in (1, 2)}

        def save(actor):
            barrier.wait()
            try:
                return self.act(actor, "design", tickets[actor], **drafts[actor])
            except civic.Denied as error:
                self.assertEqual(error.code, "CONFLICT")
                return None

        with concurrent.futures.ThreadPoolExecutor(2) as threads:
            results = dict(zip((1, 2), threads.map(save, (1, 2))))
        self.assertEqual(sum(result is not None for result in results.values()), 1)
        winner = next(actor for actor, result in results.items() if result)
        loser = 3 - winner
        latest = self.state(loser)
        self.assertEqual(latest["revision"], shared["revision"] + 1)
        self.assertEqual(latest["plots"][0]["designRev"], rev + 1)
        self.assertEqual(latest["plots"][0]["blueprint"], drafts[winner]["blueprint"])
        merged = self.act(loser, "design", id="A02", designRev=rev + 1, blueprint=sample_design("合稿"))
        self.assertEqual(merged["plots"][0]["designRev"], rev + 2)
        replay = self.act(winner, "design", tickets[winner], **drafts[winner])
        self.assertTrue(replay["replayed"])
        self.assertEqual(replay["plots"], merged["plots"])
        self.assertEqual(replay["revision"], merged["revision"])
        self.denied("REPLAY", self.act, winner, "design", tickets[winner], **drafts[loser])

    def test_legacy_plot_and_rebuild(self):
        _, login, password = self.resident(1)
        original = self.act(1, "build", id="A04", kind="house", style=2)
        with self.svc.transaction() as db:
            old = self.svc.get_world(db)
            for field in ("blueprint", "designRev", "editor", "editorName"):
                old["plots"][0].pop(field, None)
            db.execute("UPDATE island SET payload=? WHERE id=1", (json.dumps(old),))
        self.svc = self.restart()
        loaded = self.request(1, "login", name=login, password=password)
        v = loaded["plots"][0]
        self.assertIsNone(v["blueprint"])
        self.assertIsNone(v["editor"])
        self.assertEqual(v["editorName"], "")
        self.assertEqual(v["designRev"], 0)
        self.assertEqual(v["style"], 2)
        self.assertEqual(loaded["profile"], original["profile"])
        self.act(1, "rest", id="A04")
        blueprint = sample_design("云海小屋")
        self.act(1, "design", id="A04", designRev=0, blueprint=blueprint)
        unchanged = self.state(1)
        self.denied("CONFLICT", self.act, 1, "redecorate", id="A04", style=1)
        self.assertEqual(self.state(1), unchanged)
        upgraded = self.act(1, "upgrade", id="A04")["plots"][0]
        self.assertEqual(upgraded["blueprint"], blueprint)
        self.assertEqual(upgraded["level"], 2)
        self.assertEqual(upgraded["style"], 2)
        self.act(1, "demolish", id="A04")
        self.svc = self.restart()
        self.request(1, "login", name=login, password=password)
        fresh = self.act(1, "build", id="A04", kind="house")["plots"][0]
        self.assertIsNone(fresh["blueprint"])
        self.assertGreater(fresh["designRev"], upgraded["designRev"])
        self.denied("CONFLICT", self.act, 1, "design", id="A04",
                    designRev=upgraded["designRev"], blueprint=blueprint)
        self.assertEqual(self.state(1)["plots"][0], fresh)

    def test_mixed_shop_keeps_owner_accounts_separate(self):
        owner = self.resident(1)[0]["profile"]
        partner = self.resident(2)[0]["profile"]
        shop = sample_design()
        shop["items"] = [item for item in shop["items"] if item["type"] != "bed"]
        built = self.act(1, "build", id="B03", kind="shop", blueprint=shop)
        self.assertEqual(built["delta"], -cfg["build"]["shop"]["price"])
        self.assertEqual(built["plots"][0]["blueprint"], shop)
        self.denied("FACILITY", self.act, 1, "rest", id="B03")
        self.act(1, "build", id="C03", kind="factory")
        for plot in ("B03", "C03"):
            self.act(1, "editor", id=plot, editor=partner["id"])
        stock = self.act(1, "stock", id="B03", item="water", qty=2, price=9)
        rev = built["plots"][0]["designRev"]
        saved = self.act(2, "design", id="B03", designRev=rev, blueprint=sample_design())
        self.assertEqual(saved["plots"][0]["owner"], owner["id"])
        self.assertEqual(saved["plots"][0]["stock"], 2)
        self.assertEqual(saved["plots"][0]["price"], 9)
        self.assertEqual(self.act(2, "rest", id="B03")["profile"]["energy"], 100)
        cooked = self.act(2, "cook", id="B03", item="juice")
        self.assertEqual(cooked["profile"]["inventory"]["juice"], cfg["recipes"]["juice"]["qty"])
        self.assertEqual(cooked["profile"]["cash"], partner["cash"] - cfg["recipes"]["juice"]["fee"])
        self.assertEqual(self.state(1)["profile"], stock["profile"])
        self.assertEqual(self.act(1, "rest", id="B03")["profile"]["energy"], 100)
        self.denied("CHANGED", self.act, 2, "trade", id="B03", item="water", price=8)
        self.act(2, "trade", id="B03", item="water", price=9)
        before = self.state(1)
        for action, args in (("demolish", {}), ("redecorate", {"style": 2}), ("upgrade", {}),
                             ("editor", {"editor": None}), ("stock", {"price": 1, "item": "water"}),
                             ("unstock", {}), ("settle", {})):
            with self.subTest(action=action):
                self.denied("OWNER", self.act, 2, action, id="B03", **args)
        self.denied("OWNER", self.act, 2, "produce", id="C03", item="jam")
        self.denied("OWNER", self.act, 2, "collect", id="C03")
        self.assertEqual(self.state(1), before)
        self.assertEqual(self.act(1, "settle", id="B03")["delta"], 9)
        self.act(1, "editor", id="B03", editor=None)
        self.denied("OWNER", self.act, 2, "rest", id="B03")
        self.denied("OWNER", self.act, 2, "cook", id="B03", item="jam")

    def test_shop_needs_accessible_counter_and_shelf(self):
        self.resident(1)
        bp = sample_design()
        built = self.act(1, "build", id="B06", kind="shop", blueprint=bp)["plots"][0]
        self.assertTrue(built["shopOpen"])
        rev = built["designRev"]

        def check(drawing, is_open):
            nonlocal rev
            plot = self.act(1, "design", id="B06", designRev=rev, blueprint=drawing)["plots"][0]
            self.assertEqual(plot["blueprint"], drawing)
            self.assertIs(plot["shopOpen"], is_open)
            rev = plot["designRev"]

        for fixture in ("shelf", "counter"):
            with self.subTest(missing=fixture):
                check({**bp, "items": [o for o in bp["items"] if o["type"] != fixture]}, False)
        # Only the shelf is enclosed. The counter remains reachable from outdoors.
        ring = [{"x": x, "z": z, "axis": axis, "l": 0, "type": "wall", "mat": 0}
                for x, z, axis in ((-4, 0, "x"), (-4, 2, "x"), (-4, 0, "z"), (-2, 0, "z"))]
        for kind in ("wall", "rail", "glass", "window", "door"):
            with self.subTest(entrance=kind):
                check({**bp, "edges": [*ring[:-1], {**ring[-1], "type": kind}]}, kind == "door")
        spare = {"id": "extra", "type": "shelf", "l": 0, "x": 3, "z": -3, "q": 0, "tint": 6}
        check({**bp, "edges": ring, "items": [*bp["items"], spare]}, True)
        yard = {**bp, "edges": [], "cells": [], "items": [o for o in bp["items"] if o["l"] == 0]}
        check(yard, True)
        boundary = [{"x": x, "z": z, "axis": "x", "l": 0, "type": "wall", "mat": 0}
                    for z in (-12, 10) for x in range(-12, 12, 2)]
        boundary += [{"x": x, "z": z, "axis": "z", "l": 0, "type": "wall", "mat": 0}
                     for x in (-12, 12) for z in range(-12, 10, 2)]
        check({**yard, "edges": boundary}, False)
        check({**yard, "edges": boundary[1:]}, True)

        # Upper floors require connected tiles and a way up from a reachable cell.
        for fixture in ("shelf", "counter"):
            upstairs = [{**o, "l": 1} if o["type"] == fixture else o for o in yard["items"]]
            check({**bp, "items": upstairs}, False)
            for connector in ("lift", "stairs"):
                with self.subTest(fixture=fixture, connector=connector):
                    access = {"id": "up", "type": connector, "l": 0, "x": 1, "z": -3, "q": 0, "tint": 4}
                    connected = {**bp, "items": [*upstairs, access]}
                    if connector == "lift":
                        check(connected, False)
                        landing = {**access, "id": "arrival", "l": 1}
                        connected = {**bp, "items": [*upstairs, access, landing]}
                        bed = {"id": "roofbed", "type": "bed", "l": 1, "x": 1, "z": 1, "q": 0, "tint": 1}
                        check({**bp, "items": [*upstairs, access, landing, bed]}, False)
                    check(connected, True)
                    # Remove a strip of the upper floor separating the landing from the shop.
                    split = [c for c in bp["cells"] if not (c["l"] == 1 and c["z"] == -2)]
                    check({**connected, "cells": split}, False)

        # The real editor cuts a two-cell opening directly over the stairs.
        stairs = {"id": "st", "type": "stairs", "x": 1, "z": 0, "l": 0, "q": 0, "tint": 0}
        upstairs = [{**o, "l": 1} if o["type"] == "shelf" else o for o in yard["items"]]
        hole = [c for c in bp["cells"] if not (c["l"] and c["x"] == 0 and c["z"] in (-2, 0))]
        drawing = {**bp, "items": [*upstairs, stairs], "cells": hole}
        check(drawing, True)
        blocked = {"x": 0, "z": -2, "l": 1, "type": "rail", "mat": 0, "axis": "x"}
        check({**drawing, "edges": [blocked]}, False)

    def test_closed_shop_stock_settlement_and_reopening(self):
        _, login, pwd = self.resident(1)
        self.resident(2)
        bp = sample_design()
        closed = {**bp, "items": [o for o in bp["items"] if o["type"] != "shelf"]}
        built = self.act(1, "build", id="B05", kind="shop", blueprint=closed)["plots"][0]
        self.assertFalse(built["shopOpen"])
        order = dict(id="B05", item="berry", price=8)
        self.act(1, "stock", qty=4, **order)
        self.epoch += 600
        before = self.state(2)
        self.assertEqual(before["plots"][0]["stock"], 4)
        self.denied("CLOSED", self.act, 2, "trade", **order)
        self.assertEqual(self.state(2), before)
        opened = self.act(1, "design", id="B05", designRev=built["designRev"], blueprint=bp)["plots"][0]
        self.assertTrue(opened["shopOpen"])
        self.epoch += 59
        self.assertEqual(self.state(1)["plots"][0]["stock"], 4)
        self.epoch += 1
        self.assertEqual(self.state(2)["plots"][0]["stock"], 3)
        self.assertEqual(self.act(2, "trade", **order)["delta"], -8)
        paused = self.act(1, "design", id="B05", designRev=opened["designRev"], blueprint=closed)["plots"][0]
        self.assertFalse(paused["shopOpen"])
        self.assertEqual((paused["stock"], paused["sold"], paused["earnings"]), (2, 2, 16))
        self.epoch += 600
        self.svc = self.restart()
        restored = self.request(1, "login", name=login, password=pwd)["plots"][0]
        self.assertFalse(restored["shopOpen"])
        self.assertEqual((restored["stock"], restored["sold"], restored["earnings"]), (2, 2, 16))
        self.assertEqual(self.act(1, "settle", id="B05")["delta"], 16)
        removed = self.act(1, "unstock", id="B05")["profile"]
        self.assertEqual(removed["inventory"]["berry"], 1)
        self.act(1, "stock", **order)
        self.epoch += 300
        self.act(1, "design", id="B05", designRev=paused["designRev"], blueprint=bp)
        self.epoch += 59
        self.assertEqual(self.state(1)["plots"][0]["stock"], 2)
        self.epoch += 1
        sold = self.state(1)["plots"][0]
        self.assertEqual((sold["stock"], sold["sold"], sold["earnings"]), (1, 3, 8))

    def test_factory_equipment_and_pending_batch(self):
        self.resident(1)
        bp = sample_design("海风工坊")
        idle = self.act(1, "build", id="C05", kind="factory", blueprint=bp)["plots"][0]
        self.assertFalse(idle["canFood"])
        self.assertFalse(idle["canGoods"])
        rev = idle["designRev"]

        def equip(machine, food, goods):
            nonlocal rev
            items = [{"id": "machine", "type": machine, "l": 0, "x": 1, "z": 1, "q": 0, "tint": 7}]
            drawing = {**bp, "items": items if machine else []}
            plot = self.act(1, "design", id="C05", designRev=rev, blueprint=drawing)["plots"][0]
            self.assertIs(plot["canFood"], food)
            self.assertIs(plot["canGoods"], goods)
            rev = plot["designRev"]
            return plot

        self.denied("FACILITY", self.act, 1, "produce", id="C05", item="jam")
        self.act(1, "buy", item="salt", qty=2)
        self.act(1, "buy", item="oil")
        equip("vat", True, False)
        before = self.state(1)
        for item in ("lamp", "soap"):
            self.denied("FACILITY", self.act, 1, "produce", id="C05", item=item)
        self.assertEqual(self.state(1), before)
        batch = self.act(1, "produce", id="C05", item="jam")["plots"][0]["batch"]
        self.assertEqual(equip(None, False, False)["batch"], batch)
        self.denied("WAIT", self.act, 1, "collect", id="C05")
        self.epoch = batch["until"]
        self.assertEqual(self.act(1, "collect", id="C05")["profile"]["inventory"]["jam"], 1)
        equip("lathe", False, True)
        before = self.state(1)
        for item in ("jam", "juice", "cake", "meal"):
            self.denied("FACILITY", self.act, 1, "produce", id="C05", item=item)
        self.assertEqual(self.state(1), before)
        batch = self.act(1, "produce", id="C05", item="soap")["plots"][0]["batch"]
        self.epoch = batch["until"]
        equip(None, False, False)
        self.assertEqual(self.act(1, "collect", id="C05")["profile"]["inventory"]["soap"], 1)
        equip("belt", True, True)
        self.act(1, "buy", item="wood", qty=2)
        self.act(1, "buy", item="glass", qty=2)
        for item in ("juice", "lamp"):
            batch = self.act(1, "produce", id="C05", item=item)["plots"][0]["batch"]
            self.epoch = batch["until"]
            produced = self.act(1, "collect", id="C05")["profile"]["inventory"]
            self.assertEqual(produced[item], cfg["recipes"][item]["qty"])

    def test_quote_and_furnished_kitchen(self):
        self.resident(1)
        before = self.state(1)
        blank = {"v": 1, "name": "新草稿", "roof": "none", "cells": [], "edges": [], "items": []}
        self.denied("BLUEPRINT", self.act, 1, "build", id="A07", kind="house", blueprint=blank)
        self.assertEqual(self.state(1), before)
        home = self.act(1, "build", id="A07", kind="house")["plots"][0]
        meal = self.act(1, "cook", id="A07", item="jam")
        self.assertEqual(meal["profile"]["inventory"]["jam"], 1)
        self.assertEqual(meal["delta"], -cfg["recipes"]["jam"]["fee"])
        fields = ("owner", "level", "designRev", "style")
        quote = {k: home[k] for k in fields}
        self.act(1, "upgrade", id="A07", quote=quote)
        after = self.state(1)
        for name in ("upgrade", "redecorate", "demolish"):
            self.denied("CONFLICT", self.act, 1, name, id="A07", quote=quote, style=2)
        self.denied("BLUEPRINT", self.act, 1, "design", id="A07", blueprint=blank, designRev=after["plots"][0]["designRev"])
        self.denied("CONFLICT", self.act, 1, "design", id="A07", blueprint=sample_design(), designRev=home["designRev"])
        self.assertEqual(self.state(1), after)
        quote = {k: after["plots"][0][k] for k in fields}
        self.act(1, "design", id="A07", designRev=quote["designRev"], blueprint=sample_design("山谷"))
        final = self.state(1)
        self.denied("CONFLICT", self.act, 1, "redecorate", id="A07", style=1, quote=quote)
        self.assertEqual(self.state(1), final)

    def test_kitchen_recipes_and_rollback(self):
        self.resident(1)
        home = self.act(1, "build", id="A05", kind="house")
        no_kitchen = sample_design("起居室")
        no_kitchen["items"] = [it for it in no_kitchen["items"] if it["type"] != "kitchen"]
        home = self.act(1, "design", id="A05", designRev=home["plots"][0]["designRev"], blueprint=no_kitchen)
        self.denied("FACILITY", self.act, 1, "cook", id="A05", item="jam")
        self.act(1, "design", id="A05", designRev=home["plots"][0]["designRev"],
                 blueprint=sample_design("双莓厨房"))
        ready = self.state(1)
        self.denied("RECIPE", self.act, 1, "cook", id="A05", item="lamp")
        self.denied("MATERIAL", self.act, 1, "cook", id="A05", item="cake")
        self.assertEqual(self.state(1), ready)
        for item in ("milk", "berry", "bread", "fish"):
            self.act(1, "buy", item=item)
        for dish in ("jam", "juice", "cake", "meal"):
            recipe = cfg["recipes"][dish]
            before = self.state(1)["profile"]
            expected = before["inventory"].copy()
            for raw, count in recipe["need"].items():
                expected[raw] -= count
                if not expected[raw]:
                    del expected[raw]
            expected[dish] = recipe["qty"]
            ticket = secrets.token_hex(16)
            cooked = self.act(1, "cook", ticket, id="A05", item=dish)
            self.assertEqual(cooked["profile"]["inventory"], expected)
            self.assertEqual(cooked["profile"]["cash"], before["cash"] - recipe["fee"])
            repeated = self.act(1, "cook", ticket, id="A05", item=dish)
            self.assertTrue(repeated["replayed"])
            self.assertEqual(repeated["profile"], cooked["profile"])
        bought = self.act(1, "buy", item="berry", qty=2)
        self.act(1, "deposit", amount=bought["profile"]["cash"])
        empty = self.state(1)
        self.denied("CASH", self.act, 1, "cook", id="A05", item="jam")
        self.assertEqual(self.state(1), empty)

    def test_blueprint_bounds_and_rollback(self):
        self.resident(1)
        bp = sample_design()
        before = self.state(1)
        self.denied("BLUEPRINT", self.act, 1, "build", id="B04", kind="shop",
                    blueprint={**bp, "owner": 2})
        self.assertEqual(self.state(1), before)
        self.act(1, "build", id="B04", kind="shop")
        built = self.state(1)
        rev = built["plots"][0]["designRev"]
        for version in (None, True, -1, 0.5, "0", 2**53):
            self.denied("INPUT", self.act, 1, "design", id="B04", blueprint=bp, designRev=version)
        self.denied("INPUT", self.act, 1, "design", id="B04", blueprint=bp)
        cell, edge, item = (bp[key][0] for key in ("cells", "edges", "items"))
        bad = [None, [], False, {}, {**bp, "owner": 17}, {**bp, "editor": 77},
               {**bp, "items": None}, {**bp, "edges": {}}, {**bp, "cells": [None]},
               {**bp, "cells": [cell] * 241}, {**bp, "edges": [edge] * 361},
               {**bp, "items": [item] * 101}, {**bp, "edges": [edge, edge]},
               {**bp, "cells": [cell, cell]}, {**bp, "items": [item, item]},
               {**bp, "roof": "https://example.invalid"}, {**bp, "roof": {}},
               {**bp, "name": "莓" * 70000}]
        bad.extend({**bp, "v": v} for v in (True, "1", 2, -1, None))
        bad.extend({**bp, "name": name} for name in
                   ("", "  ", "🍓" * 17, None, [], "<img>", "\n", "\u202e", "\ud800"))
        for section, patches in (
            ("cells", [{"x": -14}, {"x": 12}, {"z": 10}, {"z": -1}, {"l": 1},
                       {"l": 3}, {"l": False}, {"mat": 5}, {"mat": "1"}, {"x": True}]),
            ("edges", [{"axis": "y"}, {"type": []}, {"type": "script"}, {"mat": -1},
                       {"x": 12}, {"z": 10, "axis": "z"}, {"x": -11}, {"l": 1.5}]),
            ("items", [{"id": "i" * 33}, {"id": ""}, {"id": "i\n"}, {"id": "$item"},
                       {"type": "script"}, {"type": []}, {"url": "example.invalid"},
                       {"q": 4}, {"tint": 0x1000000}, {"tint": True}, {"l": -1},
                       {"z": -12.25}, {"x": 12.25}, {"x": 1.1}, {"x": float("inf")},
                       {"x": float("nan")}, {"z": "2"}]),
        ):
            bad.extend({**bp, section: [{**bp[section][0], **patch}]} for patch in patches)
        for i, invalid in enumerate(bad):
            with self.subTest(case=i):
                self.denied("BLUEPRINT", self.act, 1, "design", id="B04",
                            designRev=rev, blueprint=invalid)
        self.assertEqual(self.state(1), built)

    def test_full_drawing_and_incremental_sync(self):
        self.resident(1)
        self.request(2, "init")
        bp = sample_design("🍓" * 16)
        # Three floors in reverse order. Exercise all per-array capacities.
        bp["cells"] = [{"x": x, "z": z, "l": l, "mat": 4}
                       for l in (2, 1, 0) for x in range(-10, 10, 2) for z in range(-8, 8, 2)]
        bp["edges"] = [{"x": x, "z": z, "l": l, "axis": axis, "mat": 0, "type": "window"}
                       for l in range(3) for axis in ("x", "z")
                       for x in range(-10, 10, 2) for z in range(-6, 6, 2)]
        bp["items"] = [{"id": str(i).zfill(32), "type": civic.FURNITURE[i % len(civic.FURNITURE)],
                        "x": -9.75 + i % 10 * 2, "z": -7.5 + i // 10 * 1.5,
                        "l": i % 3, "q": 3, "tint": 0xffffff} for i in range(100)]
        self.assertGreater(len(civic.compact(bp)), 30000)
        first = self.act(1, "build", id="B01", kind="shop", blueprint=bp)
        self.assertEqual(first["plots"][0]["blueprint"], bp)
        rev = first["plots"][0]["designRev"]
        self.assertEqual(self.state(2)["plots"], first["plots"])
        known = {"B01": rev}
        partial = self.request(2, "state", knownDesigns=known)
        self.assertNotIn("blueprint", partial["plots"][0])
        self.assertLess(len(civic.compact(partial)), 3000)
        self.act(1, "stock", id="B01", item="water", price=3)
        self.assertEqual(self.request(2, "state", knownDesigns=known)["plots"][0]["price"], 3)
        updated = self.act(1, "design", id="B01", designRev=rev, blueprint={**bp, "roof": "tile"})
        self.assertEqual(self.request(2, "state", knownDesigns=known)["plots"], updated["plots"])
        self.assertEqual(self.state(1)["plots"], updated["plots"])

    def test_inventory_and_jobs(self):
        self.resident(1)
        for k in ("collect", "glide", "rail", "surf", "cliff", "reef", "fishing", "guide", "hike"):
            j = self.act(1,"job",id=k,reward=999999)
            self.assertEqual(j["delta"],cfg["jobs"][k]["reward"])
            self.denied("COOLDOWN",self.act,1,"job",id=k)
            self.act(1,"service",id="rescue")
        self.denied("MATERIAL",self.act,1,"job",id="delivery")
        self.act(1, "buy", item="meal")
        self.act(1, "job", id="delivery")
        self.assertNotIn("meal",self.state(1)["profile"]["inventory"])
        self.act(1,"service",id="hospital")
        self.act(1,"use",item="bread")
        self.epoch+=450
        p=self.state(1)["profile"]
        self.assertLess(p["energy"],100)
        self.assertLess(p["hunger"],100)
        self.assertEqual(self.act(1,"service",id="restaurant")["profile"]["hunger"],100)

    def test_clock_rates_and_privacy(self):
        clock = civic.WorldClock()
        initial=clock.packet()
        self.assertEqual(initial["revision"],0)
        self.assertAlmostEqual(initial["minutes"],540,delta=.5)
        stopped=clock.packet({"minutes":1121.73,"rate":0})
        self.assertEqual(clock.packet()["minutes"],stopped["minutes"])
        for rate in civic.RATES:
            self.assertEqual(clock.packet({"rate":rate})["rate"],rate)
        clock.packet({"minutes":1439.9,"rate":30})
        clock.anchor-=1
        packet=clock.packet()
        self.assertEqual(packet["day"],2)
        self.assertGreater(packet["minutes"],20)
        self.assertEqual(clock.packet({"minutes":float("inf"),"rate":99})["revision"],packet["revision"])

    def test_luggage_returns_and_old_save(self):
        guest = self.request(1, "init")["profile"]
        self.assertFalse(guest.pop("luggage"))
        self.assertFalse(guest.pop("postcards"))
        # Simulate an existing V9 profile from before these services.
        with self.svc.transaction() as db:
            p = self.svc.get_profile(db, guest["id"])
            del p["luggage"], p["postcards"]
            self.svc.commit(db, p, self.epoch)
        before = self.state(1)["profile"]
        self.assertEqual(before["luggage"], {})
        self.assertEqual(before["postcards"], [])
        self.assertEqual(self.act(1, "service", id="luggage")["delta"], 0)
        ticket = secrets.token_hex(16)
        first = self.act(1, "stash", ticket, item="berry", qty=3)
        self.assertEqual(first["delta"], -5)
        self.assertEqual(first["profile"]["luggage"], {"berry": 3})
        self.assertEqual(first["profile"]["inventory"]["berry"], 1)
        repeat = self.act(1, "stash", ticket, item="berry", qty=3)
        self.assertTrue(repeat["replayed"])
        self.assertEqual(repeat["profile"], first["profile"])
        self.denied("MATERIAL", self.act, 1, "stash", item="berry", qty=2)
        self.denied("MATERIAL", self.act, 1, "reclaim", item="berry", qty=4)
        self.denied("INPUT", self.act, 1, "reclaim", item="berry", qty=-1)
        self.denied("UNKNOWN", self.act, 1, "stash", item="constructor")
        self.assertEqual(self.state(1)["profile"], first["profile"])
        r, name, pwd = self.resident(1)
        self.assertEqual(r["profile"]["luggage"], {"berry": 3})
        self.resident(2)
        self.denied("MATERIAL", self.act, 2, "reclaim", owner=guest["id"], item="berry")
        self.assertFalse(self.state(2)["profile"]["luggage"])
        back = self.act(1, "reclaim", item="berry", qty=2)
        self.assertEqual(back["delta"], 0)
        self.assertEqual(back["profile"]["inventory"]["berry"], 3)
        self.assertEqual(back["profile"]["luggage"], {"berry": 1})
        self.svc = self.restart()
        loaded = self.request(1, "login", name=name, password=pwd)["profile"]
        self.assertEqual(loaded["luggage"], {"berry": 1})
        space = cfg["limits"]["inventory"] - sum(loaded["inventory"].values())
        while space > 0:
            qty = min(space, cfg["limits"]["order"])
            full = self.act(1, "buy", item="water", qty=qty)
            space -= qty
        self.denied("CAPACITY", self.act, 1, "reclaim", item="berry")
        self.assertEqual(self.state(1)["profile"], full["profile"])
        self.act(1, "deposit", amount=full["profile"]["cash"])
        self.denied("CASH", self.act, 1, "stash", item="water")
        self.assertEqual(self.state(1)["profile"]["inventory"], full["profile"]["inventory"])
        self.act(1, "use", item="water")
        final = self.act(1, "reclaim", item="berry")["profile"]
        self.assertEqual(final["cash"], 0)
        self.assertEqual(final["luggage"], {})
        self.assertEqual(final["inventory"]["berry"], 4)

    def test_postcard_archive_and_privacy(self):
        _, name, pwd = self.resident(1)
        self.resident(2)
        self.denied("MATERIAL", self.act, 1, "service", id="post", text="未寄出")
        bought = self.act(1, "buy", item="postcard", qty=14)
        for bad in (None, 12, ["岛"], "🍓" * 61, "abc" * 21):
            self.denied("INPUT", self.act, 1, "service", id="post", text=bad)
        self.assertEqual(self.state(1)["profile"], bought["profile"])
        blank = self.act(1, "service", id="post")
        self.assertEqual(blank["profile"]["postcards"], [{"at": self.epoch, "text": ""}])
        ticket = secrets.token_hex(8)
        long = "🍓" * 60
        first = self.act(1, "service", ticket, id="post", text=long)
        self.assertEqual(first["profile"]["postcards"][0]["text"], long)
        again = self.act(1, "service", ticket, id="post", text=long)
        self.assertTrue(again["replayed"])
        self.assertEqual(first["profile"], again["profile"])
        for i in range(12):
            self.epoch += 1
            latest = self.act(1, "service", id="post", text=f"  海镜的晚霞 {i}  ")
        p = latest["profile"]
        self.assertEqual(len(p["postcards"]), 12)
        self.assertEqual(p["postcards"][0], {"at": self.epoch, "text": "海镜的晚霞 11"})
        self.assertEqual(p["postcards"][-1]["text"], "海镜的晚霞 0")
        self.assertNotIn("postcard", p["inventory"])
        self.assertEqual(p["cash"], bought["profile"]["cash"] - 14 * cfg["services"]["post"]["price"])
        self.assertNotIn("海镜的晚霞", str(self.state(2)))
        self.assertNotIn("海镜的晚霞", str(p["ledger"]))
        self.svc = self.restart()
        self.assertEqual(self.request(1, "login", name=name, password=pwd)["profile"]["postcards"], p["postcards"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
