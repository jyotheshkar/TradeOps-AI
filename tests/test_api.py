import unittest
import importlib.util


@unittest.skipUnless(importlib.util.find_spec("fastapi") and importlib.util.find_spec("httpx"),
                     "Install requirements.txt for dashboard tests")
class ApiTests(unittest.TestCase):
    def test_api(self):
        from fastapi.testclient import TestClient
        from tubeops.api import app
        with TestClient(app) as client:
            self.assertIn("TubeOps AI", client.get("/").text)
            self.assertEqual(client.get("/health").json()["mode"], "simulation")
            self.assertEqual(client.get("/replay/central").json()["avoided_gbp"], 450)
            self.assertEqual(client.get("/replay/unknown").status_code, 422)
