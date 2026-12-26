import unittest
from importlib.util import find_spec

from tradeops.core import SCENARIOS, replay


@unittest.skipUnless(find_spec("langgraph"), "Install requirements.txt for graph parity")
class ParallelTests(unittest.TestCase):
    def test_graph_agrees_with_baseline(self):
        from tradeops.graph import replay_graph
        for scenario in SCENARIOS:
            with self.subTest(scenario=scenario):
                self.assertEqual(replay_graph(scenario), replay(scenario))


@unittest.skipUnless(all(find_spec(k) for k in ("fastapi", "langgraph", "httpx")),
                     "Install requirements.txt for API tests")
class WebTests(unittest.TestCase):
    def test_routes(self):
        from fastapi.testclient import TestClient
        from tradeops.api import app
        with TestClient(app) as client:
            self.assertEqual(client.get("/health").json(), {"mode": "simulation"})
            self.assertEqual(client.get("/replay/other").status_code, 422)
            for name in SCENARIOS:
                response = client.get("/replay/" + name)
                self.assertEqual(response.status_code, 200)
                baseline = client.get("/replay/" + name + "?parallel=false")
                self.assertEqual(response.json(), baseline.json())
                self.assertEqual(response.json()["route"], replay(name)["route"])

    def test_local_viewer(self):
        from fastapi.testclient import TestClient
        from tradeops.api import app
        with TestClient(app) as client:
            self.assertIn("TradeOps AI", client.get("/").text)
            for path in ("player.mjs", "scene.mjs", "screen.css", "vendor/three.module.min.js",
                         "Current_System_Design_Architecture.png"):
                self.assertEqual(client.get("/" + path).status_code, 200)
