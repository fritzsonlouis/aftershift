import csv
import unittest
from investigate import ROOT, build, investigate


class Investigation(unittest.TestCase):
    def setUp(self):
        with (ROOT / "cases.csv").open() as stream:
            self.rows = list(csv.DictReader(stream))

    def session(self, **updates):
        return investigate([dict(self.rows[0], **updates)])[0]

    def test_time_boundary(self):
        self.assertEqual(self.session(recovery_minutes="30")["score"], 9)
        self.assertEqual(self.session(recovery_minutes="31")["score"], 7)

    def test_failures(self):
        self.assertEqual(self.session(failures="2")["score"], 8)
        self.assertEqual(self.session(failures="20")["score"], 9)

    def test_authorized_export(self):
        self.assertEqual(self.session(role="analyst", previous_role="")["score"], 4)

    def test_denied_export(self):
        self.assertEqual(self.session(status="403")["score"], 6)

    def test_session_isolation(self):
        self.assertEqual(investigate(self.rows)[0], self.session())
        self.assertEqual(investigate(self.rows), investigate(reversed(self.rows)))

    def test_order(self):
        times = [event[0] for event in self.session()["timeline"]]
        self.assertEqual(times, sorted(times))

    def test_bad_input(self):
        for update in (dict(role="admin"), dict(case="<script>"), dict(status="500"),
                       dict(extra="x"), dict(failures="21"), dict(recovery_minutes="-1")):
            with self.assertRaises(ValueError):
                self.session(**update)

    def test_duplicate(self):
        with self.assertRaises(ValueError):
            investigate(self.rows * 2)

    def test_transfer_is_context_only(self):
        changed = self.session()
        baseline = self.session(previous_role="")
        self.assertEqual(changed["signals"], baseline["signals"])
        self.assertEqual([e[3] for e in changed["timeline"][:2]], ["analyst", "auditor"])
        self.assertEqual(baseline["timeline"][0][2], "role")

    def test_reject_invalid_transfers(self):
        for role in ("auditor", "root"):
            with self.assertRaises(ValueError):
                self.session(previous_role=role)

    def test_output_contains_no_placeholders(self):
        html = build()
        for placeholder in ("__CASES__", "__STYLE__", "__SCRIPT__"):
            self.assertNotIn(placeholder, html)

    def test_artifact_rebuild(self):
        self.assertEqual(build(), (ROOT / "docs/index.html").read_text(encoding="utf8"))


if __name__ == "__main__":
    unittest.main()
