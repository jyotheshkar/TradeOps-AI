"""Deterministic training scenario. Times are fictional minutes from 08:30."""
from dataclasses import dataclass
from itertools import permutations
from typing import Literal

Incident = Literal["normal", "central", "both"]
INCIDENTS = {"normal": set(), "central": {"Central"}, "both": {"Central", "Jubilee"}}


@dataclass(frozen=True)
class Engineer:
    name: str
    station: str
    skills: tuple[str, ...]


@dataclass(frozen=True)
class Job:
    ticket: str
    station: str
    skill: str
    due: int
    penalty: int
    owner: str


TEAM = (
    Engineer("Asha", "Stratford", ("network", "desktop")),
    Engineer("Noah", "Bank", ("network", "desktop")),
    Engineer("Maya", "Canada Water", ("desktop",)),
)
JOBS = (
    Job("IT-41", "Liverpool Street", "network", 20, 450, "Asha"),
    Job("IT-42", "Canary Wharf", "desktop", 30, 150, "Maya"),
)
# Pre-checked example itineraries only. Same-line legs, including walking buffers.
ROUTES = {
    ("Stratford", "Liverpool Street"): ("Central", 16),
    ("Bank", "Liverpool Street"): ("Central", 8),
    ("Stratford", "Canary Wharf"): ("Jubilee", 18),
    ("Canada Water", "Canary Wharf"): ("Jubilee", 9),
}
BACKUPS = {
    ("Bank", "Liverpool Street"): ("Northern + Metropolitan via Moorgate", 15),
}


def option(person: Engineer, job: Job, closed: set[str]):
    if job.skill not in person.skills:
        return None
    pair = person.station, job.station
    route = ROUTES.get(pair)
    if route and route[0] in closed:
        route = BACKUPS.get(pair)
    if not route or route[1] > job.due:
        return None
    return {"engineer": person.name, "origin": person.station,
            "route": route[0], "minutes": route[1]}


def plan(incident: Incident = "central") -> dict:
    """Minimise unserved penalties, then changes, then minutes. Small cases only."""
    closed = INCIDENTS[incident]
    choices = [{p.name: option(p, j, closed) for p in TEAM} for j in JOBS]

    def score(names):
        trips = [c[n] for c, n in zip(choices, names)]
        return (sum(j.penalty for j, t in zip(JOBS, trips) if not t),
                sum(t is not None and n != j.owner for t, n, j in zip(trips, names, JOBS)),
                sum(t["minutes"] for t in trips if t))

    originals = tuple(j.owner for j in JOBS)
    winner = min(permutations([p.name for p in TEAM], len(JOBS)), key=score)
    rows = []
    for job, name, candidates in zip(JOBS, winner, choices):
        trip = candidates[name]
        action = "escalate" if not trip else "keep" if name == job.owner else "reassign"
        rows.append({"ticket": job.ticket, "destination": job.station,
                     "original": job.owner, "action": action, "trip": trip,
                     "deadline_minutes": job.due, "penalty_gbp": job.penalty})
    before, after = score(originals)[0], score(winner)[0]
    return {"incident": incident, "simulation": True, "status": "review_required",
            "before_gbp": before, "after_gbp": after, "avoided_gbp": before - after,
            "jobs": rows}
