import asyncio
import hmac
import os
import re
import logging
import uuid
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any, Optional

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Header, BackgroundTasks
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel
from pymongo import ASCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

from seed_data import build_all
from mcg import MCG_2022
from cricket_sync import run_sync
from dotenv import load_dotenv

load_dotenv()

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
SEED_VERSION = 6

CONTENT = ["profile", "formats", "captaincy", "captaincy_series", "timeline", "bio_sections", "family", "ipl_seasons", "centuries", "fifties",
           "innings", "awards", "records", "tournaments", "iconic", "partnerships", "videos", "gallery", "quiz", "fitness", "mindset",
           "jerseys", "domestic", "meta", "stories"]
SEARCHABLE = ["centuries", "innings", "tournaments", "awards", "records", "ipl_seasons", "iconic", "timeline", "partnerships"]
SEARCH_FIELDS = ["title", "subtitle", "opponent", "venue", "competition", "type", "award", "record", "summary", "partner", "year_str"]

INDEXES = {c: [IndexModel([("id", ASCENDING)], name="id", unique=True)] for c in CONTENT}
INDEXES["users"] = [IndexModel([("user_id", ASCENDING)], name="user_id", unique=True)]
INDEXES["user_sessions"] = [IndexModel([("session_token", ASCENDING)], name="token", unique=True)]
INDEXES["bookmarks"] = [IndexModel([("user_id", ASCENDING), ("item_id", ASCENDING)], name="user_item", unique=True)]
INDEXES["quiz_results"] = [IndexModel([("user_id", ASCENDING)], name="user")]

app = FastAPI()
api = APIRouter(prefix="/api")
logger = logging.getLogger(__name__)


async def ensure_indexes():
    for col, models in INDEXES.items():
        for m in models:
            try:
                await db[col].create_indexes([m])
            except Exception as exc:
                logger.error("ensure_indexes(%s): %s", col, exc)


async def seed():
    state = await db.seed_state.find_one({"id": "seed"}, {"_id": 0})
    if state and state.get("version") == SEED_VERSION:
        return
    data = build_all()
    data["stories"] = [MCG_2022]
    for col, docs in data.items():
        # Keep auto-synced (API) records across re-seeds; seed values never overwrite them.
        await db[col].delete_many({"synced": {"$ne": True}})
        kept = {d["id"] for d in await db[col].find({"synced": True}, {"id": 1}).to_list(5000)}
        docs = [d for d in docs if d["id"] not in kept]
        for d in docs:
            d["year_str"] = str(d.get("year", ""))
        if docs:
            await db[col].insert_many([dict(d) for d in docs])
    await db.seed_state.update_one({"id": "seed"}, {"$set": {"version": SEED_VERSION}}, upsert=True)
    logger.info("Seeded content v%s", SEED_VERSION)


def check_col(col: str):
    if col not in CONTENT:
        raise HTTPException(404, "Unknown collection")


PUBLIC_CONTENT = {"profile", "formats", "centuries", "awards", "timeline", "ipl_seasons", "meta", "stories"}


@api.get("/")
async def root():
    return {"message": "King Kohli API"}


@api.get("/content/{col}")
async def list_content(col: str, request: Request):
    check_col(col)
    if col not in PUBLIC_CONTENT:
        await require_user(request)
    params = dict(request.query_params)
    q = params.pop("q", None)
    sort = params.pop("sort", None)
    order = -1 if params.pop("order", "asc") == "desc" else 1
    try:
        skip = max(int(params.pop("skip", 0)), 0)
        limit = min(max(int(params.pop("limit", 500)), 1), 500)
        if "year" in params and params["year"] not in ("", "all"):
            int(params["year"])
        if "runs_min" in params and params["runs_min"] != "":
            int(params["runs_min"])
    except ValueError:
        raise HTTPException(400, "year, runs_min, skip and limit must be integers")
    filt: dict[str, Any] = {}
    for k, v in params.items():
        if v in ("", "all"):
            continue
        if k in ("year", "runs_min"):
            if k == "runs_min":
                filt["runs"] = {"$gte": int(v)}
            else:
                filt["year"] = int(v)
        elif v in ("true", "false"):
            filt[k] = v == "true"
        else:
            filt[k] = v
    if q:
        rx = {"$regex": re.escape(q), "$options": "i"}
        filt["$or"] = [{f: rx} for f in SEARCH_FIELDS]
    cur = db[col].find(filt, {"_id": 0})
    if sort:
        cur = cur.sort(sort, order)
    total = await db[col].count_documents(filt)
    items = await cur.skip(skip).limit(limit).to_list(limit)
    return {"items": items, "total": total}


@api.get("/content/{col}/{item_id}")
async def get_content(col: str, item_id: str, request: Request):
    check_col(col)
    if col not in PUBLIC_CONTENT:
        await require_user(request)
    doc = await db[col].find_one({"id": item_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Not found")
    return doc


@api.get("/search")
async def search(q: str, request: Request):
    await require_user(request)
    if len(q.strip()) < 2:
        return {"results": []}
    rx = {"$regex": re.escape(q.strip()), "$options": "i"}
    results = []
    for col in SEARCHABLE:
        docs = await db[col].find({"$or": [{f: rx} for f in SEARCH_FIELDS]}, {"_id": 0, "id": 1, "title": 1, "subtitle": 1, "route": 1}).limit(6).to_list(6)
        results += [{**d, "group": col} for d in docs]
    return {"results": results}


# ---------- Auth (Emergent Google) ----------
class SessionIn(BaseModel):
    session_id: str


async def current_user(request: Request) -> Optional[dict]:
    token = request.cookies.get("session_token")
    auth = request.headers.get("Authorization", "")
    if not token and auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        return None
    s = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not s:
        return None
    exp = s["expires_at"]
    if isinstance(exp, str):
        exp = datetime.fromisoformat(exp)
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp < datetime.now(timezone.utc):
        return None
    return await db.users.find_one({"user_id": s["user_id"]}, {"_id": 0})


async def require_user(request: Request) -> dict:
    u = await current_user(request)
    if not u:
        raise HTTPException(401, "Not authenticated")
    return u


@api.post("/auth/session")
async def auth_session(body: SessionIn, response: Response):
    async with httpx.AsyncClient(timeout=15) as hc:
        r = await hc.get("https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data", headers={"X-Session-ID": body.session_id})
    if r.status_code != 200:
        raise HTTPException(401, "Invalid session")
    data = r.json()
    now = datetime.now(timezone.utc)
    existing = await db.users.find_one({"email": data["email"]}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": data["name"], "picture": data.get("picture"), "last_login_at": now.isoformat()},
             "$inc": {"login_count": 1}},
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({"user_id": user_id, "email": data["email"], "name": data["name"], "picture": data.get("picture"),
                                   "created_at": now.isoformat(), "last_login_at": now.isoformat(), "login_count": 1})
    await db.user_sessions.insert_one({"user_id": user_id, "session_token": data["session_token"],
                                       "expires_at": datetime.now(timezone.utc) + timedelta(days=7), "created_at": datetime.now(timezone.utc)})
    response.set_cookie("session_token", data["session_token"], httponly=True, secure=True, samesite="none", path="/", max_age=7 * 24 * 3600)
    return await db.users.find_one({"user_id": user_id}, {"_id": 0})


@api.get("/auth/me")
async def auth_me(request: Request):
    # Guests get 200 with null so public pages don't log 401s; protected routes still use require_user.
    return await current_user(request)


@api.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/", secure=True, samesite="none")
    return {"ok": True}


# ---------- Fan profile ----------
class BookmarkIn(BaseModel):
    item_id: str
    title: str
    route: str
    kind: str = "innings"


class QuizResultIn(BaseModel):
    category: str
    score: int
    total: int


@api.get("/me/fan")
async def fan_profile(request: Request):
    u = await require_user(request)
    bms = await db.bookmarks.find({"user_id": u["user_id"]}, {"_id": 0}).to_list(500)
    results = await db.quiz_results.find({"user_id": u["user_id"]}, {"_id": 0}).sort("at", -1).to_list(200)
    return {"user": u, "bookmarks": bms, "quiz_results": results}


@api.post("/me/bookmarks")
async def add_bookmark(body: BookmarkIn, request: Request):
    u = await require_user(request)
    doc = {"user_id": u["user_id"], **body.model_dump(), "at": datetime.now(timezone.utc).isoformat()}
    await db.bookmarks.update_one({"user_id": u["user_id"], "item_id": body.item_id}, {"$set": doc}, upsert=True)
    return {"ok": True}


@api.delete("/me/bookmarks/{item_id}")
async def del_bookmark(item_id: str, request: Request):
    u = await require_user(request)
    await db.bookmarks.delete_one({"user_id": u["user_id"], "item_id": item_id})
    return {"ok": True}


@api.post("/me/quiz-results")
async def add_result(body: QuizResultIn, request: Request):
    u = await require_user(request)
    await db.quiz_results.insert_one({"user_id": u["user_id"], **body.model_dump(), "at": datetime.now(timezone.utc).isoformat()})
    return {"ok": True}


# ---------- Admin ----------
def require_admin(key: Optional[str]):
    admin_password = os.environ.get("ADMIN_PASSWORD")
    if not admin_password:
        raise HTTPException(500, "ADMIN_PASSWORD is not configured")
    if not key or not hmac.compare_digest(key, admin_password):
        raise HTTPException(401, "Invalid admin password")


@api.post("/admin/verify")
async def admin_verify(x_admin_key: Optional[str] = Header(None)):
    require_admin(x_admin_key)
    return {"ok": True, "collections": CONTENT}


@api.get("/admin/users")
async def admin_users(x_admin_key: Optional[str] = Header(None)):
    require_admin(x_admin_key)
    users = await db.users.find({}, {"_id": 0}).sort("last_login_at", -1).to_list(1000)
    for user in users:
        user_id = user["user_id"]
        user["bookmark_count"] = await db.bookmarks.count_documents({"user_id": user_id})
        user["quiz_count"] = await db.quiz_results.count_documents({"user_id": user_id})
        user["login_count"] = user.get("login_count", 1)
        user["last_login_at"] = user.get("last_login_at") or user.get("created_at")
    return {"users": users, "total": len(users)}


@api.put("/admin/content/{col}/{item_id}")
async def admin_upsert(col: str, item_id: str, body: dict, x_admin_key: Optional[str] = Header(None)):
    require_admin(x_admin_key)
    check_col(col)
    body.pop("_id", None)
    body["id"] = item_id
    if "year" in body:
        body["year_str"] = str(body["year"])
    await db[col].update_one({"id": item_id}, {"$set": body}, upsert=True)
    await db.meta.update_one({"id": "meta"}, {"$set": {"data_updated": datetime.now(timezone.utc).date().isoformat()}})
    return {"ok": True}


@api.delete("/admin/content/{col}/{item_id}")
async def admin_delete(col: str, item_id: str, x_admin_key: Optional[str] = Header(None)):
    require_admin(x_admin_key)
    check_col(col)
    res = await db[col].delete_one({"id": item_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


# ---------- Automatic cricket data sync (CricketData.org) ----------
SYNC_LOCK = asyncio.Lock()


async def sync_job(trigger: str):
    if SYNC_LOCK.locked():
        return
    async with SYNC_LOCK:
        try:
            await run_sync(db, trigger)
        except Exception:
            logger.exception("cricket sync crashed")
            await db.sync_logs.insert_one({"started_at": datetime.now(timezone.utc).isoformat(), "trigger": trigger, "status": "error", "errors": ["internal error"], "changes": [], "hits": 0})


@api.post("/cron/cricket-sync", status_code=202)
async def cron_cricket_sync(request: Request, background: BackgroundTasks):
    # Cron endpoints must ack 2xx immediately; enqueue/background the actual work.
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer ") or not hmac.compare_digest(auth[7:], os.environ["WEBHOOK_CRON_SECRET"]):
        raise HTTPException(401, "Unauthorized")
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(400, "Invalid body")
    run_id = request.headers.get("X-Webhook-Id") or (body or {}).get("run_id")
    if run_id:
        res = await db.cron_runs.update_one({"run_id": run_id}, {"$setOnInsert": {"run_id": run_id, "at": datetime.now(timezone.utc).isoformat()}}, upsert=True)
        if res.upserted_id is None:
            return {"accepted": False, "duplicate": True}
    background.add_task(sync_job, "cron")
    return {"accepted": True}


@api.post("/admin/sync", status_code=202)
async def admin_sync(background: BackgroundTasks, x_admin_key: Optional[str] = Header(None)):
    require_admin(x_admin_key)
    background.add_task(sync_job, "manual")
    return {"accepted": True}


@api.get("/admin/sync-logs")
async def admin_sync_logs(x_admin_key: Optional[str] = Header(None)):
    require_admin(x_admin_key)
    return await db.sync_logs.find({}, {"_id": 0}).sort("started_at", -1).limit(20).to_list(20)


@api.get("/sync/status")
async def sync_status():
    last = await db.sync_logs.find_one({}, {"_id": 0, "status": 1, "finished_at": 1, "started_at": 1, "trigger": 1}, sort=[("started_at", -1)])
    ok = await db.sync_logs.find_one({"status": {"$in": ["ok", "partial"]}}, {"_id": 0, "finished_at": 1}, sort=[("started_at", -1)])
    return {"provider": "CricketData.org", "configured": bool(os.environ.get("CRICKETDATA_API_KEY")), "last_run": last, "last_success": (ok or {}).get("finished_at")}


app.include_router(api)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=os.environ["CORS_ORIGINS"].split(","), allow_methods=["*"], allow_headers=["*"])
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')


@app.on_event("startup")
async def startup():
    await seed()
    app.state.index_task = asyncio.create_task(ensure_indexes())


@app.on_event("shutdown")
async def shutdown():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
