"""双莓岛 10.4. Disposable saves only. Run with python3 -B."""
from concurrent.futures import ThreadPoolExecutor
from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import secrets
import sqlite3
import tempfile
import unittest

src = Path(__file__).resolve().parents[1]
spec = spec_from_file_location("civic", src / "civic.py")
c = module_from_spec(spec)
spec.loader.exec_module(c)
cfg = json.loads((src / "civic.json").read_text(encoding="utf-8"))


class Accounts104(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.now = 1800000000
        self.seats = None
        self.restart()

    def restart(self):
        self.sessions = {}
        self.server = c.Accounts(cfg, self.folder, timestamp=lambda: self.now)
        self.server.live_pair = lambda: self.seats

    def request(self, seat, op="state", **data):
        tab = self.sessions.setdefault(seat, {"client": secrets.token_hex(16), "actor": 0, "token": ""})
        reply, token = self.server.request(dict(op=op, client=tab["client"], actor=tab["actor"], **data), tab["token"])
        if token:
            tab["token"] = token
        tab.update(actor=reply["profile"]["id"], tag=reply["seatKey"])
        return reply

    def act(self, seat, action, ticket=None, **kw):
        return self.request(seat, "act", action=action, requestId=ticket or secrets.token_hex(12), args=kw)

    def p(self, seat=1):
        return self.request(seat)["profile"]

    def fail(self, code, fn, *args, **kw):
        with self.assertRaises(c.Denied) as e:
            fn(*args, **kw)
        self.assertEqual(e.exception.code, code)

    def pair(self):
        self.pwd = secrets.token_hex(12)
        for n in (1, 2):
            self.request(n, "init")
            self.request(n, "register", name="海风"+str(n), password=self.pwd)
        self.seats = tuple(self.sessions[i]["tag"] for i in (1, 2))
        a, b = self.p(), self.p(2)
        self.args = dict(revision=a["revision"], to=b["id"], name=b["name"], amount=130)
        return a, b

    def edit_save(self, n, fn):
        with self.server.transaction() as db:
            p = self.server.get_profile(db, self.sessions[n]["actor"])
            fn(p)
            self.server.commit(db, p, self.now)

    def test_new_player_direct_transactions(self):
        w = c.new_world()
        p = c.new_player(1, cfg, self.now)
        c.transact(w, p, "deposit", {"amount": 73}, self.now, cfg)
        self.assertEqual((p["cash"], p["bank"]), (3127, 873))
        c.transact(w, p, "stash", {"item": "berry"}, self.now, cfg)
        c.transact(w, p, "service", {"id": "luggage", "item": "berry"}, self.now, cfg)
        self.assertEqual((p["cash"], p["interestCredit"]), (3117, 10))
        for i in range(130):
            c.transact(w, p, "deposit" if i % 2 else "withdraw", {"amount": 1}, self.now, cfg)
        self.assertEqual((p["cash"], p["bank"], len(p["ledger"]), p["interestCredit"]), (3117, 873, 80, 10))

    def test_upgrade(self):
        self.pair()
        self.act(1, "build", id="A01", kind="house")
        before = self.act(1, "deposit", amount=19)
        def legacy(p):
            p.pop("terms")
            p.pop("interestCredit")
            for r in p["ledger"]:
                r.pop("fixed", None)
                r.pop("fixedDelta", None)
        self.edit_save(1, legacy)
        self.restart()
        restored = self.request(1, "login", name="海风1", password=self.pwd)
        old = before["profile"]
        legacy(old)
        self.assertEqual(restored["profile"], dict(old, terms=[], interestCredit=0))
        self.assertEqual(restored["plots"], before["plots"])
        self.assertEqual(self.request(2, "login", name="海风2", password=self.pwd)["profile"]["cash"], 3200)

    def test_term_funding_clock_and_replay(self):
        p = self.request(1, "init")["profile"]
        ticket = secrets.token_hex(12)
        opts = dict(plan="tide", amount=800, revision=p["revision"])
        a = self.act(1, "termOpen", ticket, **opts)
        t = a["profile"]["terms"][0]
        self.assertEqual((t["interest"], t["ceiling"], a["bankDelta"], a["fixedDelta"]), (0, 8, -800, 800))
        self.assertTrue(self.act(1, "termOpen", ticket, **opts)["replayed"])
        self.fail("STALE", self.act, 1, "termOpen", **opts)
        self.fail("BANK", self.act, 1, "withdraw", amount=1)
        # Two coins reserved from a single 40-coin NPC purchase.
        p = self.act(1, "buy", item="water", qty=10)["profile"]
        self.assertEqual(p["terms"][0]["interest"], 2)
        self.server.clock.packet({"minutes": 1437, "rate": 30})
        self.now -= 30
        args = dict(id=t["id"], revision=p["revision"])
        self.fail("EARLY", self.act, 1, "termRedeem", **args)
        self.fail("EARLY", self.act, 1, "termRedeem", early=1, **args)
        self.now = t["until"] - 1
        self.fail("EARLY", self.act, 1, "termRedeem", **args)
        self.now += 1
        self.act(1, "service", id="spa")
        self.assertEqual(self.p()["terms"][0]["interest"], 2)
        args["revision"] = self.p()["revision"]
        ticket = secrets.token_hex(12)
        paid = self.act(1, "termRedeem", ticket, **args)["profile"]
        self.assertEqual((paid["cash"], paid["bank"], paid["terms"], paid["interestCredit"]), (3092, 802, [], 68))
        self.assertTrue(self.act(1, "termRedeem", ticket, **args)["replayed"])
        self.fail("TERM", self.act, 1, "termRedeem", id=t["id"], revision=paid["revision"])
        self.assertEqual(self.p(), paid)

    def test_principal_ceiling_bad_amounts(self):
        p = self.request(1, "init")["profile"]
        for n in (0, 1, -1, 1.5, False, "200", None, 10**12):
            self.fail("INPUT", self.act, 1, "termOpen", plan="moon", amount=n, revision=p["revision"])
        self.fail("UNKNOWN", self.act, 1, "termOpen", plan="__proto__", amount=200, revision=p["revision"])
        self.assertEqual(p, self.p())
        self.edit_save(1, lambda p: p.update(bank=c.MAX_BALANCE-2))
        self.act(1, "service", id="spa")
        row = self.act(1, "termOpen", revision=self.p()["revision"], plan="moon", amount=300)["profile"]
        self.assertEqual(row["terms"][0]["interest"], 2)
        self.fail("LIMIT", self.act, 1, "deposit", amount=1)
        self.act(1, "termRedeem", revision=row["revision"], id=row["terms"][0]["id"], early=True)
        self.assertEqual((self.p()["bank"], self.p()["interestCredit"]), (c.MAX_BALANCE-2, 68))

    def test_early_redirect_and_limit(self):
        self.request(1, "init")
        self.act(1, "service", id="spa")
        for _ in range(4):
            self.act(1, "termOpen", revision=self.p()["revision"], plan="moon", amount=100)
        p = self.p()
        self.fail("LIMIT", self.act, 1, "termOpen", revision=p["revision"], plan="tide", amount=100)
        self.assertEqual([v["interest"] for v in p["terms"]], [3, 0, 0, 0])
        self.act(1, "termRedeem", revision=p["revision"], id=p["terms"][0]["id"], early=True)
        self.assertEqual([v["interest"] for v in self.p()["terms"]], [3, 0, 0])
        self.now += 3601
        for t in self.p()["terms"]:
            self.act(1, "termRedeem", revision=self.p()["revision"], id=t["id"])
        self.assertEqual((self.p()["bank"], self.p()["interestCredit"]), (803, 8))
        self.now += c.IDLE_LIMIT
        self.fail("SESSION", self.request, 1)

    def test_transfer_duplicate_restart(self):
        a, b = self.pair()
        before = self.request(1)
        self.assertEqual(before["companion"], dict(id=b["id"], name=b["name"]))
        ticket = secrets.token_hex(12)
        with ThreadPoolExecutor(2) as pool:
            results = list(pool.map(lambda _: self.act(1, "transfer", ticket, **self.args), range(2)))
        self.assertEqual(sum(bool(r.get("replayed")) for r in results), 1)
        self.assertEqual(self.request(2)["revision"], before["revision"] + 1)
        self.assertEqual((self.p()["cash"], self.p(2)["cash"]), (a["cash"]-130, b["cash"]+130))
        self.assertEqual(self.p()["ledger"][0]["delta"] + self.p(2)["ledger"][0]["delta"], 0)
        self.fail("STALE", self.act, 1, "transfer", **self.args)
        self.fail("REPLAY", self.act, 1, "transfer", ticket, **dict(self.args, amount=129))
        self.seats = None
        self.restart()
        self.request(1, "login", name=a["name"], password=self.pwd)
        self.assertTrue(self.act(1, "transfer", ticket, **self.args)["replayed"])
        r = self.request(2, "login", name=b["name"], password=self.pwd)
        self.assertEqual(r["profile"]["cash"], b["cash"] + 130)
        self.assertIsNone(r["companion"])

    def test_no_other_seats_bad_input_and_rotation(self):
        a, b = self.pair()
        for code, changes in [
            ("INPUT", {"amount": False}), ("INPUT", {"amount": "130"}), ("INPUT", {"amount": 1.1}),
            ("INPUT", {"amount": -1}), ("INPUT", {"amount": 0}), ("INPUT", {"to": True}),
            ("PEER", {"name": "另一位"}), ("PEER", {"to": a["id"]}), ("CASH", {"amount": a["cash"]+1})]:
            self.fail(code, self.act, 1, "transfer", **dict(self.args, **changes))
        original = self.seats
        for pair in (None, (original[0],original[0]), (original[0], "other")):
            self.seats = pair
            self.fail("PEER", self.act, 1, "transfer", **self.args)
        self.seats = original
        self.assertEqual((self.p(), self.p(2)), (a, b))
        self.edit_save(2, lambda p: p.update(cash=c.MAX_BALANCE))
        self.fail("LIMIT", self.act, 1, "transfer", **self.args)
        self.request(2, "logout")
        self.fail("PEER", self.act, 1, "transfer", **self.args)
        self.assertEqual(self.p(), a)

    def test_disk_failure_rolls_back_both(self):
        a, b = self.pair()
        ticket = secrets.token_hex(12)
        with self.server.transaction() as db:
            db.execute("CREATE TRIGGER fail BEFORE INSERT ON receipt BEGIN SELECT RAISE(ABORT, 'storage'); END")
        with self.assertRaises(sqlite3.IntegrityError):
            self.act(1, "transfer", ticket, **self.args)
        self.assertEqual((self.p(), self.p(2)), (a, b))
        with self.server.transaction() as db:
            db.execute("DROP TRIGGER fail")
        self.assertFalse(self.act(1, "transfer", ticket, **self.args).get("replayed"))

    def test_residence_cash_bank_and_secrecy(self):
        a, b = self.pair()
        total = a["cash"] + a["bank"]
        key, (price, title) = next((k, v) for k, v in cfg["apartments"].items() if v[0] <= total)
        # Pay partly from each balance. Never fund terms by returning a home.
        self.act(1, "deposit", amount=a["cash"]-313)
        a = self.p()
        args = dict(id=key, revision=a["revision"])
        self.fail("INPUT", self.act, 1, "buyResidence", **args, price=1)
        ticket = secrets.token_hex(16)
        sold = self.act(1, "buyResidence", ticket, **args)
        self.assertEqual(sold["deeds"][key]["owner"], a["id"])
        self.assertEqual(sold["deeds"][key]["price"], price)
        self.assertTrue(sold["message"].endswith(str(-price)))
        self.assertEqual(sold["delta"] + sold["bankDelta"], -price)
        self.assertEqual(sold["profile"]["cash"], 0)
        self.assertEqual(sold["profile"]["bank"], total-price)
        self.assertIn(title, sold["profile"]["ledger"][0]["label"])
        self.assertTrue(self.act(1, "buyResidence", ticket, **args)["replayed"])
        self.fail("STALE", self.act, 1, "buyResidence", **args)
        self.fail("OCCUPIED", self.act, 2, "buyResidence", id=key, revision=b["revision"])
        self.fail("OWNER", self.act, 2, "returnResidence", id=key, revision=b["revision"])
        self.fail("OWNER", self.act, 2, "lockResidence", id=key, revision=b["revision"], private=False)
        self.act(1, "lockResidence", id=key, revision=sold["profile"]["revision"], private=True)
        visible = self.request(2)["deeds"][key]
        self.assertEqual(set(visible), {"private", "at", "price", "owner"})
        self.assertTrue(visible["private"])
        self.restart()
        self.request(1, "init")
        resumed = self.request(1, "login", name="海风1", password=self.pwd)
        self.assertEqual(visible, resumed["deeds"][key])
        undone = self.act(1, "returnResidence", id=key, revision=resumed["profile"]["revision"])
        self.assertNotIn(key, undone["deeds"])
        self.assertTrue(undone["message"].endswith("+" + str(price)))
        for k in ("cash", "bank", "terms", "interestCredit"):
            self.assertEqual(a[k], undone["profile"][k])
        self.fail("OWNER", self.act, 1, "returnResidence", id=key, revision=undone["profile"]["revision"])

    def test_only_one_owner(self):
        a,b = self.pair()
        key = min(cfg["apartments"], key=lambda k: cfg["apartments"][k][0])
        def buy(i):
            try:
                return self.act(i, "buyResidence", id=key, revision=[a,b][i-1]["revision"])["deeds"][key]["owner"]
            except c.Denied as e:
                return e.code
        with ThreadPoolExecutor(max_workers=2) as pool:
            result = list(pool.map(buy, (1,2)))
        self.assertEqual(result.count("OCCUPIED"),1)
        self.assertIn(self.request(1)["deeds"][key]["owner"],result)
        self.assertEqual(sum(v["cash"]+v["bank"] for v in (self.p(),self.p(2)))+cfg["apartments"][key][0],
                         sum(v["cash"]+v["bank"] for v in (a,b)))

    def test_residence_declined_without_debit(self):
        g = self.request(3,"init")["profile"]
        key = max(cfg["apartments"], key=lambda k: cfg["apartments"][k][0])
        self.fail("REGISTER", self.act, 3, "buyResidence", id=key, revision=g["revision"])
        a, b = self.pair()
        self.fail("UNKNOWN", self.act, 1, "buyResidence", id="no-such-flat", revision=a["revision"])
        self.fail("BANK", self.act, 1, "buyResidence", id=key, revision=a["revision"])
        self.assertEqual(self.p()["cash"], a["cash"])
        self.assertEqual(self.p()["bank"], a["bank"])
        self.assertNotIn(key,self.request(1)["deeds"])

if __name__ == "__main__":
    unittest.main(verbosity=2)
