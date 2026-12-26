"""Run the same fixture checks as parallel LangGraph nodes without model calls."""
from operator import or_
from typing import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph

from .core import CHECKS, Scenario, checkpoint, intake


class State(TypedDict, total=False):
    scenario: Scenario
    case: dict
    checks: Annotated[dict, or_]


def investigate(check):
    def run(state: State):
        return {"checks": check(state["case"])}
    return run


def join(state: State):
    checks = state["checks"]
    return {"case": {**state["case"], "checks": checks, **checkpoint(checks)}}


def build_graph():
    names = [fire.__name__ for fire in CHECKS]
    graph = StateGraph(State)
    graph.add_node("compare", lambda s: {"case": intake(s["scenario"])})
    graph.add_edge(START, "compare")
    for name, check in zip(names, CHECKS):
        graph.add_node(name, investigate(check))
    graph.add_conditional_edges("compare", lambda s: names if s["case"]["route"] == "investigate" else END)
    graph.add_node("evidence", join)
    graph.add_edge(names, "evidence")
    graph.add_edge("evidence", END)
    return graph.compile()


def replay_graph(scenario: Scenario = "break") -> dict:
    return build_graph().invoke({"scenario": scenario})["case"]
