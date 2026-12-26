import unittest
from tubeops.core import plan, option, TEAM, JOBS


class ReplayTests(unittest.TestCase):
    def test_normal_preserves_owners(self):
        result = plan("normal")
        self.assertEqual([r["action"] for r in result["jobs"]], ["keep", "keep"])
        self.assertEqual(result["avoided_gbp"], 0)

    def test_closure(self):
        result = plan("central")
        self.assertEqual((result["before_gbp"], result["after_gbp"]), (450, 0))
        self.assertEqual(result["jobs"][0]["trip"]["engineer"], "Noah")
        self.assertNotIn("Central", result["jobs"][0]["trip"]["route"])

    def test_unreachable(self):
        result = plan("both")
        self.assertEqual(result["after_gbp"], 150)
        self.assertEqual(result["jobs"][1]["action"], "escalate")
        self.assertIsNone(result["jobs"][1]["trip"])

    def test_skill_constraint(self):
        from dataclasses import replace
        self.assertIsNone(option(replace(TEAM[0], skills=("desktop",)), JOBS[0], set()))

    def test_deadline(self):
        from dataclasses import replace
        self.assertIsNone(option(TEAM[0], replace(JOBS[0], due=15), set()))

    def test_repeatable_review_only(self):
        for case in ("normal", "central", "both"):
            result = plan(case)
            self.assertEqual(result, plan(case))
            self.assertEqual(result["status"], "review_required")
            names = [r["trip"]["engineer"] for r in result["jobs"] if r["trip"]]
            self.assertEqual(len(names), len(set(names)))
