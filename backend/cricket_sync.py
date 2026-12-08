"""CricketData.org (cricapi.com) sync: career stats + new completed-match innings for Virat Kohli."""
import logging
import os
import re
from datetime import datetime, timezone

import httpx

BASE = "https://api.cricapi.com/v1"
TEAMS = ("india", "royal challengers")
FORMAT_MAP = {"test": "test", "odi": "odi", "t20i": "t20i", "t20": "t20i", "ipl": "ipl"}
STAT_MAP = {"m": "matches", "inn": "innings", "no": "not_outs", "runs": "runs", "hs": "highest", "avg": "average", "sr": "strike_rate",
            "100s": "hundreds", "100": "hundreds", "50s": "fifties", "50": "fifties", "4s": "fours", "6s": "sixes", "200s": "double_hundreds"}
INT_FIELDS = {"matches", "innings", "not_outs", "runs", "hundreds", "fifties", "fours", "sixes", "double_hundreds"}
log = logging.getLogger("cricket_sync")


class SyncError(Exception):
    pass


def now():
    return datetime.now(timezone.utc).isoformat()


class Client:
    def __init__(self, key):
        self.key, self.hits = key, 0

    async def get(self, endpoint, **params):
        self.hits += 1
        async with httpx.AsyncClient(timeout=20) as c:
            r = await c.get(f"{BASE}/{endpoint}", params={"apikey": self.key, "offset": 0, **params})
        try:
            payload = r.json()
        except ValueError:
            raise SyncError(f"{endpoint}: invalid JSON (HTTP {r.status_code})")
        if r.status_code >= 400 or payload.get("status") != "success":
            raise SyncError(f"{endpoint}: {str(payload.get('reason') or payload.get('status') or r.status_code)[:120]}")
        return payload.get("data")


def parse_num(field, v):
    s = str(v).strip().replace(",", "")
    if field == "highest":
        return s if re.fullmatch(r"\d+\*?", s) else None
    try:
        return int(float(s)) if field in INT_FIELDS else round(float(s), 2)
    except ValueError:
        return None


def parse_stats(stats):
    out = {}
    for s in stats or []:
        if str(s.get("fn", "")).strip().lower() != "batting":
            continue
        fmt = FORMAT_MAP.get(str(s.get("matchtype", "")).strip().lower())
        field = STAT_MAP.get(str(s.get("stat", "")).strip().lower())
        if not fmt or not field:
            continue
        val = parse_num(field, s.get("value"))
        if val is not None:
            out.setdefault(fmt, {})[field] = val
    return out


def validate(current, new):
    """Reject provider data that would move cumulative totals backwards."""
    for k in ("matches", "runs", "hundreds", "fifties"):
        if isinstance(current.get(k), int) and isinstance(new.get(k), int) and new[k] < current[k]:
            return f"{k} decreased ({current[k]} -> {new[k]})"
    if "runs" not in new:
        return "no runs field"
    return None


def kohli_row(card):
    for inn in card.get("scorecard") or []:
        for row in inn.get("batting") or []:
            name = (row.get("batsman") or {}).get("name", "")
            if "virat kohli" in name.lower():
                return row, inn.get("inning", "")
    return None, None


def fmt_of(match):
    mt = str(match.get("matchType", "")).lower()
    name = str(match.get("name", "")).lower()
    if "indian premier league" in name or "ipl" in name or any("royal challengers" in t.lower() for t in match.get("teams", [])):
        return "IPL"
    return {"test": "Test", "odi": "ODI", "t20": "T20I", "t20i": "T20I"}.get(mt)


async def run_sync(db, trigger):
    key = os.environ.get("CRICKETDATA_API_KEY")
    entry = {"started_at": now(), "trigger": trigger, "status": "running", "hits": 0, "changes": [], "errors": []}
    if not key:
        entry.update(status="not_configured", finished_at=now(), errors=["CRICKETDATA_API_KEY is not set"])
        await db.sync_logs.insert_one(dict(entry))
        return entry
    cli = Client(key)
    try:
        await sync_stats(db, cli, entry)
    except SyncError as e:
        entry["errors"].append(f"stats: {e}")
    try:
        await sync_matches(db, cli, entry)
    except SyncError as e:
        entry["errors"].append(f"matches: {e}")
    except Exception as e:  # unexpected provider shape
        log.exception("match sync failed")
        entry["errors"].append(f"matches: unexpected {type(e).__name__}")
    entry.update(hits=cli.hits, finished_at=now(), status="ok" if not entry["errors"] else ("partial" if entry["changes"] else "error"))
    if entry["changes"]:
        await db.meta.update_one({"id": "meta"}, {"$set": {"data_updated": datetime.now(timezone.utc).date().isoformat()}})
    await db.sync_logs.insert_one(dict(entry))
    return entry


async def sync_stats(db, cli, entry):
    state = await db.sync_state.find_one({"id": "state"}) or {}
    pid = state.get("player_id")
    if not pid:
        found = await cli.get("players", search="Virat Kohli") or []
        match = next((p for p in found if p.get("name", "").lower() == "virat kohli" and "india" in str(p.get("country", "")).lower()), None)
        if not match:
            raise SyncError("player not found in provider search")
        pid = match["id"]
        await db.sync_state.update_one({"id": "state"}, {"$set": {"player_id": pid}}, upsert=True)
    info = await cli.get("players_info", id=pid) or {}
    parsed = parse_stats(info.get("stats"))
    if not parsed:
        raise SyncError("players_info returned no batting stats")
    for fid, vals in parsed.items():
        cur = await db.formats.find_one({"id": fid}, {"_id": 0}) or {}
        bad = validate(cur, vals)
        if bad:
            entry["errors"].append(f"{fid} rejected: {bad}")
            continue
        diff = {k: v for k, v in vals.items() if cur.get(k) != v}
        if diff:
            await db.formats.update_one({"id": fid}, {"$set": {**diff, "synced": True, "synced_at": now(), "source": "CricketData.org (auto-sync)"}}, upsert=True)
            entry["changes"].append(f"{fid}: " + ", ".join(f"{k}={v}" for k, v in diff.items()))


async def sync_matches(db, cli, entry):
    matches = await cli.get("currentMatches") or []
    for m in matches:
        teams = [t.lower() for t in m.get("teams", [])]
        if not m.get("matchEnded") or not any(any(x in t for x in TEAMS) for t in teams):
            continue
        mid = m["id"]
        seen = await db.api_matches.find_one({"id": mid}) or {}
        if seen.get("fetch_count", 0) >= 2:
            continue  # fetched once on completion and once more for provider corrections
        card = await cli.get("match_scorecard", id=mid) or {}
        await db.api_matches.update_one({"id": mid}, {"$set": {"id": mid, "name": m.get("name"), "status": m.get("status"), "fetched_at": now()}, "$inc": {"fetch_count": 1}}, upsert=True)
        row, inning = kohli_row(card)
        fmt = fmt_of(card or m)
        if not row or not fmt:
            continue
        await upsert_innings(db, mid, card, m, row, inning, fmt, entry)


async def upsert_innings(db, mid, card, m, row, inning, fmt, entry):
    try:
        runs, balls = int(row.get("r")), int(row.get("b"))
    except (TypeError, ValueError):
        entry["errors"].append(f"{mid}: invalid batting row")
        return
    dismissal = row.get("dismissal") or (row.get("dismissal-wicket") or {}).get("dismissal") or row.get("dismissal-text") or ""
    not_out = "not out" in str(dismissal).lower() or not dismissal
    teams = m.get("teams", [])
    opp = next((t for t in teams if "india" not in t.lower() and "royal challengers" not in t.lower()), "Unknown")
    date = (card.get("date") or m.get("date") or "")[:10]
    winner = str(card.get("matchWinner") or "").lower()
    result = "Won" if winner and ("india" in winner or "royal challengers" in winner) else ("Lost" if winner else (card.get("status") or "—"))
    score = f"{runs}{'*' if not_out else ''}"
    doc = {"id": f"api-{mid}", "format": fmt, "runs": runs, "balls": balls, "not_out": not_out, "score": score,
           "strike_rate": round(runs * 100 / balls, 2) if balls else None, "fours": row.get("4s"), "sixes": row.get("6s"),
           "opponent": opp, "venue": card.get("venue") or m.get("venue") or "", "date": date, "year": int(date[:4]) if date else None,
           "year_str": date[:4], "competition": card.get("name") or m.get("name") or "", "result": result, "won": result == "Won",
           "chasing": "2" in str(inning) if fmt != "Test" else False, "dismissal": dismissal, "context": card.get("status") or "",
           "kind": "century" if runs >= 100 else "fifty" if runs >= 50 else "innings", "title": f"{score} vs {opp}",
           "subtitle": f"{fmt} · {card.get('venue') or ''}", "route": "/matches", "synced": True, "source": "CricketData.org", "synced_at": now()}
    existing = await db.innings.find_one({"id": doc["id"]})
    await db.innings.update_one({"id": doc["id"]}, {"$set": doc}, upsert=True)
    entry["changes"].append(f"{'updated' if existing else 'new'} innings {score} vs {opp} ({fmt})")
    if fmt == "IPL":
        return
    if runs >= 100:
        ton = await db.centuries.find_one({"id": f"ton-{mid}"})
        extra = {"format_no": ton["format_no"], "overall_no": ton["overall_no"]} if ton else {
            "format_no": await db.centuries.count_documents({"format": fmt}) + 1, "overall_no": await db.centuries.count_documents({}) + 1}
        await db.centuries.update_one({"id": f"ton-{mid}"}, {"$set": {**doc, "id": f"ton-{mid}", **extra, "home_away": "—", "country": "—",
                                       "competition": doc["competition"], "story": "Added automatically from the verified scorecard.", "route": "/centuries"}}, upsert=True)
        if not ton:
            entry["changes"].append(f"new century #{extra['overall_no']}")
    elif runs >= 50:
        await db.fifties.update_one({"id": f"fifty-{mid}"}, {"$set": {**doc, "id": f"fifty-{mid}", "route": "/half-centuries"}}, upsert=True)
