import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')
ADMIN_KEY = os.environ.get('ADMIN_KEY')
SESSION = os.environ.get('TEST_SESSION')


@pytest.fixture
def s():
    return requests.Session()


# Content API
class TestContent:
    def test_root(self, s):
        assert s.get(f"{BASE_URL}/api/").json()["message"]

    def test_centuries_total(self, s):
        d = s.get(f"{BASE_URL}/api/content/centuries").json()
        assert d["total"] == 86 and len(d["items"]) == 86
        assert all("_id" not in i for i in d["items"])

    def test_centuries_odi(self, s):
        assert s.get(f"{BASE_URL}/api/content/centuries?format=ODI").json()["total"] == 55

    def test_centuries_test_t20(self, s):
        assert s.get(f"{BASE_URL}/api/content/centuries?format=Test").json()["total"] == 30
        assert s.get(f"{BASE_URL}/api/content/centuries?format=T20I").json()["total"] == 1

    def test_innings_kind_fifty(self, s):
        d = s.get(f"{BASE_URL}/api/content/innings?kind=fifty").json()
        assert d["total"] > 0 and all(i["kind"] == "fifty" for i in d["items"])

    def test_tournaments_type(self, s):
        d = s.get(f"{BASE_URL}/api/content/tournaments?type=T20 World Cup").json()
        assert d["total"] > 0 and all(i["type"] == "T20 World Cup" for i in d["items"])

    def test_q_filter(self, s):
        d = s.get(f"{BASE_URL}/api/content/centuries?q=Adelaide").json()
        assert d["total"] > 0

    def test_sort_and_pagination(self, s):
        d = s.get(f"{BASE_URL}/api/content/centuries?sort=runs&order=desc&limit=5").json()
        runs = [i["runs"] for i in d["items"]]
        assert runs == sorted(runs, reverse=True) and len(runs) == 5 and d["total"] == 86

    def test_story(self, s):
        r = s.get(f"{BASE_URL}/api/content/stories/mcg-2022")
        assert r.status_code == 200 and r.json()["id"] == "mcg-2022"

    def test_guest_can_browse_all_content(self, s):
        collections = [
            "profile", "formats", "captaincy", "captaincy_series", "timeline", "bio_sections",
            "family", "ipl_seasons", "centuries", "fifties", "innings", "awards", "records",
            "tournaments", "iconic", "partnerships", "videos", "gallery", "quiz", "fitness",
            "mindset", "jerseys", "domestic", "meta", "stories",
        ]
        for collection in collections:
            response = s.get(f"{BASE_URL}/api/content/{collection}")
            assert response.status_code == 200, collection
            assert {"items", "total"} <= response.json().keys(), collection

    def test_unknown_col(self, s):
        assert s.get(f"{BASE_URL}/api/content/nope").status_code == 404

    def test_unknown_item(self, s):
        assert s.get(f"{BASE_URL}/api/content/centuries/nope").status_code == 404

    # Non-numeric int params -> 400 (iteration_1 fix)
    @pytest.mark.parametrize("qs", ["year=abc", "skip=x", "limit=abc", "runs_min=zz"])
    def test_invalid_int_param(self, s, qs):
        r = s.get(f"{BASE_URL}/api/content/centuries?{qs}")
        assert r.status_code == 400, f"{qs} got {r.status_code}"
        assert "integers" in r.json()["detail"]

    def test_valid_year_runs_min(self, s):
        d = s.get(f"{BASE_URL}/api/content/centuries?year=2016&runs_min=150").json()
        assert d["total"] >= 1 and all(i["year"] == 2016 and i["runs"] >= 150 for i in d["items"])
        assert s.get(f"{BASE_URL}/api/content/centuries?year=all").json()["total"] == 86

    def test_search(self, s):
        d = s.get(f"{BASE_URL}/api/search?q=pakistan").json()
        assert len(d["results"]) > 0 and all("group" in x for x in d["results"])

    def test_search_short(self, s):
        assert s.get(f"{BASE_URL}/api/search?q=a").json()["results"] == []


# Admin API (note: admin PUT bumps meta.data_updated to today; restore to seed DATA_UPDATED afterwards)
class TestAdmin:
    def test_no_key(self, s):
        assert s.post(f"{BASE_URL}/api/admin/verify").status_code == 401
        assert s.put(f"{BASE_URL}/api/admin/content/videos/test-item", json={}).status_code == 401
        assert s.delete(f"{BASE_URL}/api/admin/content/videos/test-item").status_code == 401

    def test_wrong_key(self, s):
        assert s.post(f"{BASE_URL}/api/admin/verify", headers={"X-Admin-Key": "bad"}).status_code == 401

    def test_crud(self, s):
        if not ADMIN_KEY:
            pytest.skip("ADMIN_KEY env not set")
        h = {"X-Admin-Key": ADMIN_KEY}
        assert s.post(f"{BASE_URL}/api/admin/verify", headers=h).json()["ok"]
        r = s.put(f"{BASE_URL}/api/admin/content/videos/TEST_api_item", headers=h, json={"title": "TEST_video", "year": 2020})
        assert r.status_code == 200
        g = s.get(f"{BASE_URL}/api/content/videos/TEST_api_item").json()
        assert g["title"] == "TEST_video" and g["year_str"] == "2020"
        # partial PUT merges ($set) - title kept
        assert s.put(f"{BASE_URL}/api/admin/content/videos/TEST_api_item", headers=h, json={"year": 2021}).status_code == 200
        g = s.get(f"{BASE_URL}/api/content/videos/TEST_api_item").json()
        assert g["title"] == "TEST_video" and g["year"] == 2021 and g["year_str"] == "2021"
        assert s.delete(f"{BASE_URL}/api/admin/content/videos/TEST_api_item", headers=h).status_code == 200
        assert s.get(f"{BASE_URL}/api/content/videos/TEST_api_item").status_code == 404
        # delete unknown -> 404
        assert s.delete(f"{BASE_URL}/api/admin/content/videos/TEST_api_item", headers=h).status_code == 404
        assert s.put(f"{BASE_URL}/api/admin/content/nope/x", headers=h, json={}).status_code == 404


# Auth + fan API
class TestFan:
    def test_unauth(self, s):
        # Guests can browse the archive but account-specific fan data stays private.
        r = s.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 200 and r.json() is None
        assert s.get(f"{BASE_URL}/api/auth/me", headers={"Authorization": "Bearer bogus"}).json() is None
        assert s.post(f"{BASE_URL}/api/me/bookmarks", json={"item_id": "x", "title": "x", "route": "/"}).status_code == 401
        assert s.get(f"{BASE_URL}/api/me/fan").status_code == 401

    def test_fan_flow(self, s):
        if not SESSION:
            pytest.skip("TEST_SESSION env not set (seed per /app/auth_testing.md)")
        h = {"Authorization": f"Bearer {SESSION}"}
        me = s.get(f"{BASE_URL}/api/auth/me", headers=h)
        assert me.status_code == 200 and me.json()["name"] == "Test User"
        assert s.post(f"{BASE_URL}/api/me/bookmarks", headers=h, json={"item_id": "ton-odi-1", "title": "107", "route": "/centuries", "kind": "century"}).status_code == 200
        assert s.post(f"{BASE_URL}/api/me/quiz-results", headers=h, json={"category": "TEST", "score": 3, "total": 5}).status_code == 200
        f = s.get(f"{BASE_URL}/api/me/fan", headers=h).json()
        assert any(b["item_id"] == "ton-odi-1" for b in f["bookmarks"])
        assert any(q["category"] == "TEST" for q in f["quiz_results"])
        assert s.delete(f"{BASE_URL}/api/me/bookmarks/ton-odi-1", headers=h).status_code == 200
        f = s.get(f"{BASE_URL}/api/me/fan", headers=h).json()
        assert not any(b["item_id"] == "ton-odi-1" for b in f["bookmarks"])
