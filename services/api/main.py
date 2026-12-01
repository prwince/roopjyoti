import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
from contextlib import asynccontextmanager, contextmanager
from pathlib import Path
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field, HttpUrl, StringConstraints

BASE_DIR = Path(__file__).resolve().parent
DATABASE = Path(os.environ.get("DATABASE_PATH", str(BASE_DIR / "catalogue.db")))
UPLOADS = Path(os.environ.get("UPLOADS_PATH", str(DATABASE.parent / "uploads")))
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "")
SESSION_SECRET = os.environ.get("SESSION_SECRET", "") or secrets.token_hex(32)
SESSION_SECONDS = 8 * 60 * 60
login_attempts: dict[str, list[float]] = {}

ProductImage = HttpUrl | Literal["c1.webp", "c2.webp", "c3.webp", "c4.webp", "c5.webp", "c6.webp", "c7.webp", "c8.webp"] | Annotated[str, StringConstraints(pattern=r"^/api/images/[a-f0-9]{32}\.(jpg|png|webp)$")]


class ProductInput(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    category: Literal["Signature", "Botanical", "Celebration", "Gift Sets"]
    price: int = Field(ge=1, le=1000000)
    scent: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1, max_length=3000)
    image: ProductImage
    images: list[ProductImage] = Field(default_factory=list, max_length=9)
    weight: str = Field(min_length=1, max_length=40)
    burn_time: str = Field(min_length=1, max_length=40)
    badge: str = Field(default="", max_length=30)
    available: bool = True


class LoginInput(BaseModel):
    password: str = Field(min_length=1, max_length=256)


@contextmanager
def database():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()


def initialize_database():
    DATABASE.parent.mkdir(parents=True, exist_ok=True)
    seed_products = json.loads((BASE_DIR / "seed.json").read_text())
    with database() as connection:
        connection.execute("CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, data TEXT NOT NULL)")
        connection.execute("CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY)")
        connection.execute("CREATE TABLE IF NOT EXISTS admin_sessions (token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL)")
        connection.execute("DELETE FROM admin_sessions WHERE expires_at <= ?", (int(time.time()),))
        if not connection.execute("SELECT 1 FROM metadata WHERE key = 'seeded'").fetchone():
            for product in seed_products:
                identifier = product["id"]
                data = {key: value for key, value in product.items() if key != "id"}
                connection.execute("INSERT INTO products VALUES (?, ?)", (identifier, json.dumps(data)))
            connection.execute("INSERT INTO metadata VALUES ('seeded')")
        if not connection.execute("SELECT 1 FROM metadata WHERE key = 'local-images-v1'").fetchone():
            legacy_images = {
                f"https://images.unsplash.com/{photo}?auto=format&fit=crop&w=1000&q=85"
                for photo in (
                    "photo-1603006905003-be475563bc59", "photo-1602874801006-e26c39f9a8d9",
                    "photo-1605651202774-7d573fd3f12d", "photo-1602523961358-f9f03dd557db",
                )
            }
            for product in seed_products:
                row = connection.execute("SELECT data FROM products WHERE id = ?", (product["id"],)).fetchone()
                if row:
                    data = json.loads(row["data"])
                    if data.get("image") in legacy_images:
                        data["image"] = product["image"]
                        connection.execute("UPDATE products SET data = ? WHERE id = ?", (json.dumps(data), product["id"]))
            connection.execute("INSERT INTO metadata VALUES ('local-images-v1')")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    initialize_database()
    yield


app = FastAPI(title="Roopjyoti Catalogue", lifespan=lifespan)


def require_admin(request: Request):
    token = request.cookies.get("roopjyoti_session", "")
    if not re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
        raise HTTPException(401, "Please sign in to continue.")
    token_hash = hmac.new(SESSION_SECRET.encode(), token.encode(), hashlib.sha256).hexdigest()
    with database() as connection:
        session = connection.execute(
            "SELECT expires_at FROM admin_sessions WHERE token_hash = ?", (token_hash,)
        ).fetchone()
    if not session or session["expires_at"] <= time.time():
        raise HTTPException(401, "Please sign in to continue.")
    return token_hash


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/settings")
def settings():
    return {
        "whatsapp": os.environ.get("WHATSAPP_NUMBER", ""),
        "email": os.environ.get("CONTACT_EMAIL", ""),
    }


@app.post("/api/admin/login")
def login(payload: LoginInput, request: Request, response: Response):
    address = request.client.host if request.client else "unknown"
    now = time.time()
    attempts = [attempt for attempt in login_attempts.get(address, []) if attempt > now - 900]
    login_attempts[address] = attempts
    if len(attempts) >= 10:
        raise HTTPException(429, "Too many attempts. Please try again in 15 minutes.")
    if not ADMIN_PASSWORD:
        raise HTTPException(503, "Set ADMIN_PASSWORD on the API server to enable admin access.")
    if not secrets.compare_digest(payload.password.encode(), ADMIN_PASSWORD.encode()):
        attempts.append(now)
        raise HTTPException(401, "That password isn't correct.")
    login_attempts.pop(address, None)
    token = secrets.token_urlsafe(32)
    token_hash = hmac.new(SESSION_SECRET.encode(), token.encode(), hashlib.sha256).hexdigest()
    with database() as connection:
        connection.execute("DELETE FROM admin_sessions WHERE expires_at <= ?", (int(now),))
        connection.execute("INSERT INTO admin_sessions VALUES (?, ?)", (token_hash, int(now) + SESSION_SECONDS))
    response.set_cookie(
        "roopjyoti_session", token, httponly=True,
        secure=os.environ.get("COOKIE_SECURE") == "true", samesite="strict", max_age=SESSION_SECONDS,
    )
    return {"authenticated": True}


@app.get("/api/admin/session", dependencies=[Depends(require_admin)])
def session():
    return {"authenticated": True}


@app.post("/api/admin/logout")
def logout(response: Response, token_hash: str = Depends(require_admin)):
    with database() as connection:
        connection.execute("DELETE FROM admin_sessions WHERE token_hash = ?", (token_hash,))
    response.delete_cookie("roopjyoti_session")
    return {"authenticated": False}


@app.get("/api/products")
def products():
    with database() as connection:
        return [{"id": row["id"], **json.loads(row["data"])} for row in connection.execute("SELECT * FROM products ORDER BY rowid")]


@app.post("/api/admin/images", status_code=201, dependencies=[Depends(require_admin)])
async def upload_image(request: Request):
    data = bytearray()
    async for chunk in request.stream():
        data.extend(chunk)
        if len(data) > 5 * 1024 * 1024:
            raise HTTPException(413, "Images must be 5 MB or smaller.")
    if data.startswith(b"\xff\xd8\xff"):
        extension = "jpg"
    elif data.startswith(b"\x89PNG\r\n\x1a\n"):
        extension = "png"
    elif data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        extension = "webp"
    else:
        raise HTTPException(415, "Please upload a JPEG, PNG, or WebP image.")
    UPLOADS.mkdir(parents=True, exist_ok=True)
    filename = f"{secrets.token_hex(16)}.{extension}"
    (UPLOADS / filename).write_bytes(data)
    return {"url": f"/api/images/{filename}"}


@app.get("/api/images/{filename}")
def uploaded_image(filename: str):
    if not re.fullmatch(r"[a-f0-9]{32}\.(jpg|png|webp)", filename) or not (UPLOADS / filename).is_file():
        raise HTTPException(404, "Image not found.")
    return FileResponse(UPLOADS / filename, headers={"X-Content-Type-Options": "nosniff"})


@app.post("/api/products", status_code=201, dependencies=[Depends(require_admin)])
def create_product(payload: ProductInput):
    identifier = secrets.token_hex(8)
    with database() as connection:
        connection.execute("INSERT INTO products VALUES (?, ?)", (identifier, payload.model_dump_json()))
    return {"id": identifier, **payload.model_dump(mode="json")}


@app.put("/api/products/{identifier}", dependencies=[Depends(require_admin)])
def update_product(identifier: str, payload: ProductInput):
    with database() as connection:
        result = connection.execute("UPDATE products SET data = ? WHERE id = ?", (payload.model_dump_json(), identifier))
        if result.rowcount == 0:
            raise HTTPException(404, "Product not found.")
    return {"id": identifier, **payload.model_dump(mode="json")}


@app.delete("/api/products/{identifier}", status_code=204, dependencies=[Depends(require_admin)])
def delete_product(identifier: str):
    with database() as connection:
        result = connection.execute("DELETE FROM products WHERE id = ?", (identifier,))
        if result.rowcount == 0:
            raise HTTPException(404, "Product not found.")