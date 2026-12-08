import asyncio, os
from motor.motor_asyncio import AsyncIOMotorClient
import cricket_sync as cs

FAKE = {
    "players": [{"id": "p1", "name": "Virat Kohli", "country": "India"}],
    "players_info": {"id": "p1", "stats": [
        {"fn": "batting", "matchtype": "odi", "stat": " m ", "value": "319"}, {"fn": "batting", "matchtype": "odi", "stat": "runs", "value": "15290"},
        {"fn": "batting", "matchtype": "odi", "stat": "100s", "value": "56"}, {"fn": "batting", "matchtype": "odi", "stat": "hs", "value": "183"},
        {"fn": "batting", "matchtype": "test", "stat": "runs", "value": "100"}]},
    "currentMatches": [{"id": "m1", "name": "India vs Australia, 1st ODI", "matchType": "odi", "matchEnded": True, "teams": ["India", "Australia"]}],
    "match_scorecard": {"id": "m1", "name": "India vs Australia, 1st ODI", "matchType": "odi", "venue": "Wankhede, Mumbai", "date": "2026-11-18", "matchWinner": "India",
                         "scorecard": [{"inning": "Australia Inning 1", "batting": []}, {"inning": "India Inning 1", "batting": [{"batsman": {"name": "Virat Kohli"}, "r": 107, "b": 96, "4s": 9, "6s": 2, "dismissal": "not out"}]}]},
}

async def fake_get(self, endpoint, **p):
    self.hits += 1
    return FAKE[endpoint]

def test_sync():
    async def go():
        os.environ["CRICKETDATA_API_KEY"] = "fake"
        db = AsyncIOMotorClient(os.environ.get("MONGO_URL", "mongodb://localhost:27017"))["sync_test_db"]
        await db.client.drop_database("sync_test_db")
        await db.formats.insert_many([{"id": "odi", "matches": 318, "runs": 15183, "hundreds": 55}, {"id": "test", "matches": 123, "runs": 9230}])
        cs.Client.get = fake_get
        e = await cs.run_sync(db, "test")
        odi = await db.formats.find_one({"id": "odi"})
        assert odi["runs"] == 15290 and odi["hundreds"] == 56 and odi["synced"]
        assert (await db.formats.find_one({"id": "test"}))["runs"] == 9230, "regressing stats must be rejected"
        assert any("test rejected" in x for x in e["errors"])
        assert await db.innings.count_documents({"id": "api-m1"}) == 1
        ton = await db.centuries.find_one({"id": "ton-m1"}); assert ton["score"] == "107*" and ton["overall_no"] == 1
        await cs.run_sync(db, "test")  # second fetch (correction pass) must not duplicate
        assert await db.innings.count_documents({}) == 1 and await db.centuries.count_documents({}) == 1
        e3 = await cs.run_sync(db, "test")  # fetch_count reached 2 -> no more scorecard hits
        assert e3["hits"] == 2
        await db.client.drop_database("sync_test_db")
    asyncio.run(go())
