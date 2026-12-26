import argparse
from .core import INCIDENTS, plan


def main():
    parser = argparse.ArgumentParser(description="TubeOps AI | Offline incident replay")
    parser.add_argument("incident", choices=INCIDENTS, nargs="?", default="central")
    result = plan(parser.parse_args().incident)
    print("TubeOps AI | SIMULATION | 08:30 |", result["incident"])
    for job in result["jobs"]:
        trip = job["trip"]
        print(job["ticket"], job["destination"], job["action"].upper(),
              f'{trip["engineer"]} via {trip["route"]} ({trip["minutes"]} min)'
              if trip else "No feasible route in sample")
    print("Estimated penalty exposure: GBP", result["before_gbp"], "->", result["after_gbp"])
    print("Review required. No changes sent.")


if __name__ == "__main__":
    main()
