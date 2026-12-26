from dataclasses import replace
from decimal import Decimal
import unittest

from tradeops.core import BANK, BROKER, SCENARIOS, checkpoint, compare, replay


class Checks(unittest.TestCase):
    def test_example(self):
        case = replay()
        self.assertEqual(case["value_gbp"], "850000.00")
        self.assertEqual(case["differences"], ["fund"])
        self.assertEqual(len(case["checks"]), 4)
        self.assertEqual(case["route"], "awaiting_evidence")
        self.assertFalse(case["correction_applied"])

    def test_pence_are_normalised(self):
        self.assertEqual(BANK.gbp, BROKER.gbp)
        self.assertEqual(compare(BANK, replace(BROKER, fund="A")), ("matched", []))

    def test_exact_price(self):
        self.assertIn("price", compare(BANK, replace(BROKER, price=Decimal("850.01")))[1])

    def test_stop_on_invalid(self):
        for bad in (dict(trade_id=""), dict(trade_id="wrong"), dict(shares=0),
                    dict(currency="USD"), dict(price=Decimal("NaN")), dict(fund=" ")):
            self.assertEqual(compare(BANK, replace(BROKER, **bad))[0], "data_quality")

    def test_exit_before_investigation(self):
        for scenario, route in [("invalid", "data_quality"), ("matched", "matched")]:
            case = replay(scenario)
            self.assertEqual(case["route"], route)
            self.assertFalse(case["checks"])

    def test_authority_alone_is_insufficient(self):
        case = replay("verified")
        self.assertEqual(case["route"], "analyst_review")
        case["checks"]["instruction"]["allocation_proof"] = None
        self.assertEqual(checkpoint(case["checks"])["route"], "awaiting_evidence")
        self.assertEqual(checkpoint({})["route"], "awaiting_evidence")

    def test_immutable_fixtures(self):
        for scenario in SCENARIOS:
            self.assertEqual(replay(scenario), replay(scenario))
            self.assertFalse(replay(scenario)["correction_applied"])
        self.assertEqual(BROKER.fund, "B")
