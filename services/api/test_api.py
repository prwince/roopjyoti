import importlib
import json
import os
import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient


class CatalogueTest(unittest.TestCase):
    def test_authenticated_catalogue_lifecycle(self):
        with tempfile.TemporaryDirectory() as temporary:
            os.environ["DATABASE_PATH"] = str(Path(temporary) / "test.db")
            os.environ["ADMIN_PASSWORD"] = "test-password-only"
            import main
            importlib.reload(main)
            with TestClient(main.app) as client:
                initial = client.get("/api/products").json()
                self.assertEqual(len(initial), 6)
                self.assertEqual(initial[0]["image"], "c2.webp")
                with main.database() as connection:
                    connection.execute("DELETE FROM metadata WHERE key = 'local-images-v1'")
                    legacy = {key: value for key, value in initial[0].items() if key != "id"}
                    legacy["name"] = "Keep my edited name"
                    legacy["image"] = "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1000&q=85"
                    connection.execute("UPDATE products SET data = ? WHERE id = ?", (json.dumps(legacy), initial[0]["id"]))
                    custom = {key: value for key, value in initial[1].items() if key != "id"}
                    custom["image"] = "https://example.com/my-own-candle.webp"
                    connection.execute("UPDATE products SET data = ? WHERE id = ?", (json.dumps(custom), initial[1]["id"]))
                main.initialize_database()
                migrated = client.get("/api/products").json()
                self.assertEqual(migrated[0]["image"], "c2.webp")
                self.assertEqual(migrated[0]["name"], "Keep my edited name")
                self.assertEqual(migrated[1]["image"], custom["image"])
                payload = {key: value for key, value in initial[0].items() if key != "id"}
                payload["name"] = "Test candle"
                self.assertEqual(client.post("/api/products", json=payload).status_code, 401)
                self.assertEqual(client.put(f"/api/products/{initial[0]['id']}", json=payload).status_code, 401)
                self.assertEqual(client.delete(f"/api/products/{initial[0]['id']}").status_code, 401)
                self.assertEqual(client.get("/api/admin/session").status_code, 401)
                self.assertEqual(client.post("/api/admin/logout").status_code, 401)
                image_data = (Path(__file__).resolve().parents[2] / "apps/web/src/assets/c1.webp").read_bytes()
                self.assertEqual(client.post("/api/admin/images", content=image_data).status_code, 401)
                self.assertEqual(client.post("/api/admin/login", json={"password": "wrong"}).status_code, 401)
                login_response = client.post("/api/admin/login", json={"password": "test-password-only"})
                self.assertEqual(login_response.status_code, 200)
                self.assertIn("HttpOnly", login_response.headers["set-cookie"])
                self.assertIn("SameSite=strict", login_response.headers["set-cookie"])
                session_cookie = client.cookies.get("roopjyoti_session")
                self.assertTrue(session_cookie)
                self.assertEqual(client.get("/api/admin/session").status_code, 200)
                uploads = [client.post("/api/admin/images", content=image_data) for _ in range(2)]
                self.assertTrue(all(upload.status_code == 201 for upload in uploads))
                image_urls = [upload.json()["url"] for upload in uploads]
                self.assertEqual(client.get(image_urls[0]).content, image_data)
                self.assertEqual(client.post("/api/admin/images", content=b"not an image").status_code, 415)
                self.assertEqual(client.post("/api/admin/images", content=b"x" * (5 * 1024 * 1024 + 1)).status_code, 413)
                payload["images"] = image_urls
                created = client.post("/api/products", json=payload)
                self.assertEqual(created.status_code, 201)
                self.assertEqual(created.json()["image"], "c2.webp")
                self.assertEqual(created.json()["images"], image_urls)
                self.assertEqual(client.post("/api/products", json={**payload, "image": "../missing.webp"}).status_code, 422)
                self.assertEqual(client.post("/api/products", json={**payload, "images": ["/api/images/../secret"]}).status_code, 422)
                self.assertEqual(client.post("/api/products", json={**payload, "images": image_urls * 5}).status_code, 422)
                identifier = created.json()["id"]
                main.initialize_database()
                self.assertEqual(len(client.get("/api/products").json()), 7)
                payload["name"] = "Updated candle"
                payload["image"] = image_urls[0]
                payload["images"] = [image_urls[1]]
                updated = client.put(f"/api/products/{identifier}", json=payload).json()
                self.assertEqual(updated["name"], "Updated candle")
                self.assertEqual(updated["image"], image_urls[0])
                self.assertEqual(updated["images"], [image_urls[1]])
                stored = next(product for product in client.get("/api/products").json() if product["id"] == identifier)
                self.assertEqual(stored["images"], [image_urls[1]])
                self.assertEqual(client.post("/api/products", json={**payload, "price": -1}).status_code, 422)
                self.assertEqual(client.delete(f"/api/products/{identifier}").status_code, 204)
                self.assertEqual(len(client.get("/api/products").json()), 6)
                self.assertEqual(client.delete(f"/api/products/{identifier}").status_code, 404)
                self.assertEqual(client.post("/api/admin/logout").status_code, 200)
                self.assertEqual(client.get("/api/admin/session").status_code, 401)
                client.cookies.set("roopjyoti_session", session_cookie)
                self.assertEqual(client.get("/api/admin/session").status_code, 401)
                self.assertEqual(client.post("/api/products", json=payload).status_code, 401)
                client.cookies.clear()
                client.cookies.set("roopjyoti_session", "invalid")
                self.assertEqual(client.get("/api/admin/session").status_code, 401)
                client.cookies.clear()
                self.assertEqual(client.post("/api/admin/login", json={"password": "test-password-only"}).status_code, 200)
                with main.database() as connection:
                    connection.execute("UPDATE admin_sessions SET expires_at = 0")
                self.assertEqual(client.get("/api/admin/session").status_code, 401)
                self.assertEqual(client.post("/api/admin/images", content=image_data).status_code, 401)
                self.assertEqual(client.get("/api/products").status_code, 200)
                self.assertEqual(client.get("/api/settings").status_code, 200)
                self.assertEqual(client.get(image_urls[0]).status_code, 200)


if __name__ == "__main__":
    unittest.main()