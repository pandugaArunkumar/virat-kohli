# PRD — VIRATVERSE (formerly "Virat Kohli – The Legend")
Tagline: 18 IS NOT JUST A NUMBER. IT IS A LEGACY.

## Original problem statement
Build a world-class, premium, cinematic, multi-page web app dedicated to Virat Kohli ("18. One Nation. One Legacy. Countless Records."): homepage universe, biography, Test/ODI/T20I dashboards, century & half-century archives, RCB legacy (own theme, 2016 & 2025 specials), MCG 2022 Pakistan masterclass, World Cups, Asia Cup, ICC events, domestic, captaincy, records (with status), awards, match archive, iconic innings, chase master, rivalries, fitness, jerseys, partnerships, statistics lab, gallery, videos (legal only), fan zone (quiz, badges, bookmarks), global search, grouped navigation, admin data management, strict accuracy ("Not verified" instead of invented numbers), last-updated date.

## User choices
Clarification skipped → defaults: AI artwork + licensed stock (no real Kohli photos), Emergent-managed Google sign-in + guest mode, password-protected admin, all pages built with core pages deepest.

## Architecture
- Backend: FastAPI + MongoDB. Generic content API `/api/content/{col}` (filters, q, sort, paging), `/api/content/{col}/{id}`, `/api/search`, Emergent Google auth (`/api/auth/*`), fan endpoints (`/api/me/fan|bookmarks|quiz-results`), admin (`/api/admin/*`, header X-Admin-Key = ADMIN_PASSWORD).
- Seed: `seed_data.py` + `mcg.py` + `data/centuries_wiki.json` (86 centuries parsed from Wikipedia list); re-seeds when SEED_VERSION changes (wipes admin edits).
- Frontend: React (CRA/craco), Tailwind, Framer Motion, Recharts, shadcn; lazy-loaded routes; react-query; dark default + light toggle; RCB & Pakistan pages force their own dark themes.

## Implemented (2026-11-19)
- 33 routes incl. all requested pages, mega-menu, mobile menu, breadcrumbs, Cmd+K search with deep links, page transitions, skeleton/error/empty states, reduced motion.
- Data: Test 123/9230/30; ODI 318/15183/55; T20I 125/4188/1; IPL 9336 runs (2008–2026 seasons; 2026 match aggregates pending); 86 centuries with dates/venues/results/SR/sources; curated fifties & landmark innings; tournaments; records w/ status; 28 awards; captaincy; partnerships; quiz (20 Qs) + timeline challenge; badges.
- Admin JSON editor; guest→account progress merge.
- Tested: iteration_1 & iteration_2 (backend 23/23, frontend all flows; mobile menu fix verified manually).

## Iteration 2 (2026-11-19)
- Rebranded to VIRATVERSE (title, nav, home eyebrow, footer).
- Real photos: 20 freely licensed Wikimedia Commons photos of Kohli in central config `frontend/src/lib/photos.js` (+ `backend/data/photos.json` for Gallery); credit overlay on every hero; low-res photos shown "framed"; broken images hidden (no generated fallback). All AI/stock images removed.
- Auto data sync: `backend/cricket_sync.py` (CricketData.org): players_info → formats (validated, no regressions), currentMatches → match_scorecard → innings/centuries/fifties upserts (ids api-/ton-/fifty-<matchId>, max 2 fetches per match for corrections), sync_logs, `/api/cron/cricket-sync` (Bearer WEBHOOK_CRON_SECRET, idempotent), `/api/admin/sync`, `/api/admin/sync-logs`, `/api/sync/status`; `.emergent/crons.yml` every 6h; seeding preserves synced docs. Needs CRICKETDATA_API_KEY. Unit test: backend/tests/test_cricket_sync.py.
- Home "THE KING'S MOMENTS." 9:16 reel teaser (YouTube IFrame API; official RCB/ICC shorts in `frontend/src/lib/reels.js`), muted autoplay, loop, play/pause, mute, fullscreen, next, fallback link.

## Backlog
- P1: Complete half-century & full match archive (all innings) via admin/import; per-format year/venue/opposition numeric splits (currently Statsguru links); ODI innings/SR/4s/6s; IPL 2026 matches/avg/SR; Test ducks.
- P1: Schema validation for admin upserts; non-destructive seeding.
- P2: shadcn Select for filters; deep links for iconic innings; leaderboard; share cards; more quiz questions.
