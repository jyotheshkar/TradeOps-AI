"""Exact matching is deterministic. A break requires evidence, never a live write."""
from dataclasses import asdict, dataclass, replace
from decimal import Decimal
from typing import Literal

Scenario = Literal["break", "matched", "invalid", "verified"]
SCENARIOS = ("break", "matched", "invalid", "verified")


@dataclass(frozen=True)
class Trade:
    trade_id: str
    instrument: str
    side: str
    shares: int
    price: Decimal
    currency: str
    fund: str
    settlement: str

    @property
    def gbp(self) -> Decimal:
        if self.currency == "GBP":
            return self.price
        if self.currency == "GBX":
            return self.price / 100
        raise ValueError("Unsupported quote unit")

    def valid(self) -> bool:
        return (
            all(x.strip() for x in (self.trade_id, self.instrument, self.fund, self.settlement))
            and self.currency in {"GBP", "GBX"}
            and self.shares > 0 and self.side in {"BUY", "SELL"}
            and self.price.is_finite() and self.price > 0
        )


BANK = Trade("SYN-10482", "SYN-UK-01", "BUY", 100_000, Decimal("8.50"), "GBP", "A", "T+1")
BROKER = replace(BANK, price=Decimal("850"), currency="GBX", fund="B")
HISTORY = (
    ("09:15", "client-v1", "Original instruction names Fund B."),
    ("09:42", "client-v2", "A later email requests Fund A."),
    ("09:45", "bank-v2", "Bank records Fund A."),
    ("09:50", "broker-v1", "Broker confirms Fund B."),
)


def compare(bank: Trade, broker: Trade) -> tuple[str, list[str]]:
    if not bank.valid() or not broker.valid() or bank.trade_id != broker.trade_id:
        return "data_quality", []
    fields = ("instrument", "side", "shares", "fund", "settlement")
    differences = [k for k in fields if getattr(bank, k) != getattr(broker, k)]
    if bank.gbp != broker.gbp:
        differences.append("price")
    return ("investigate" if differences else "matched"), differences


def intake(scenario: Scenario) -> dict:
    if scenario not in SCENARIOS:
        raise ValueError("Unknown scenario")
    broker = BROKER
    if scenario == "matched":
        broker = replace(broker, fund=BANK.fund)
    if scenario == "invalid":
        broker = replace(broker, trade_id="")
    route, differences = compare(BANK, broker)
    return {
        "case_id": "BRK-10482", "scenario": scenario, "mode": "simulation",
        "bank": asdict(BANK), "broker": asdict(broker),
        "value_gbp": str(BANK.shares * BANK.gbp), "differences": differences,
        "route": route, "checks": {}, "correction_applied": False,
    }


def trade_history(case):
    return {"history": [{"time": t, "source": source, "text": text}
                        for t, source, text in HISTORY]}


def instructions(case):
    verified = case["scenario"] == "verified"
    return {"instruction": {
        "source": "client-v2", "requested_fund": "A",
        "authority_proof": "authorisation-v1" if verified else None,
        "allocation_proof": "broker-recheck-v2" if verified else None,
    }}


def reference(case):
    bank, broker = Trade(**case["bank"]), Trade(**case["broker"])
    return {"reference": {"source": "listing-v1", "quote": "GBX",
                          "units_equivalent": bank.gbp == broker.gbp}}


def settlement(case):
    # This fixture uses a review window, not an exchange or regulatory deadline.
    return {"settlement": {"source": "demo-clock-v1", "minutes_to_review": 40,
                           "priority": "high" if Decimal(case["value_gbp"]) >= 500000 else "standard"}}


CHECKS = (trade_history, instructions, reference, settlement)


def checkpoint(checks):
    instruction = checks.get("instruction", {})
    ready = (checks.get("history") and checks.get("settlement")
             and checks.get("reference", {}).get("units_equivalent")
             and instruction.get("authority_proof") and instruction.get("allocation_proof"))
    if not ready:
        return {"route": "awaiting_evidence",
                "next_action": "Verify sender authority and request the latest broker allocation."}
    return {"route": "analyst_review",
            "next_action": "Review the supporting records. No approval has been granted."}


def replay(scenario: Scenario = "break") -> dict:
    case = intake(scenario)
    if case["route"] == "investigate":
        for check in CHECKS:
            case["checks"].update(check(case))
        case.update(checkpoint(case["checks"]))
    return case
