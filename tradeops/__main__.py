import argparse
import json

from .core import SCENARIOS, replay


def main():
    parser = argparse.ArgumentParser(description="Replay one synthetic UK equity trade.")
    parser.add_argument("scenario", choices=SCENARIOS, default="break", nargs="?")
    parser.add_argument("--graph", action="store_true", help="Run the LangGraph version")
    args = parser.parse_args()
    if args.graph:
        from .graph import replay_graph
        result = replay_graph(args.scenario)
    else:
        result = replay(args.scenario)
    print(json.dumps(result, indent=2, default=str))


if __name__ == "__main__":
    main()
