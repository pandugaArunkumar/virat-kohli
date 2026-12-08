import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { Trophy, ArrowLeft, ArrowRight, Crown, ExternalLink, Play } from "lucide-react";
import Particles from "@/components/common/Particles";
import DataTable from "@/components/common/DataTable";
import { PageHero, Section, Reveal, Stat, Loadable, ChartTip, AXIS, NV, StatusBadge, SkeletonGrid } from "@/components/common/kit";
import { useContent, IMG } from "@/lib/api";

const SPECIAL = {
  2016: { kicker: "The cinematic season", title: "973", lines: ["973 runs in 16 matches — the most ever in an IPL season.", "Four centuries, seven fifties, average 81.08, strike rate 152.03.", "113 off 50 balls vs Kings XI Punjab in a 15-over game (after rain).", "109 with a 229-run stand alongside AB de Villiers (129*) vs Gujarat Lions.", "Orange Cap and Most Valuable Player. RCB lost the final to SRH by 8 runs."] },
  2025: { kicker: "The 2025 moment — RCB's first IPL title", title: "Champions", lines: ["Final: RCB 190/9 vs Punjab Kings 184/7 — RCB won by 6 runs, Narendra Modi Stadium, 3 June 2025.", "Kohli top-scored with 43 off 35. Krunal Pandya (2/17) was Player of the Match. Captain: Rajat Patidar.", "Qualifier 1: RCB bowled PBKS out for 101 and won by 8 wickets at Mullanpur.", "Kohli's season: 657 runs, eight fifties, average 54.75.", "After 18 seasons with one franchise, Kohli wept on the turf as the final ball was bowled."] },
  2026: { kicker: "Back-to-back", title: "Again.", lines: ["Final: Gujarat Titans 155/8; RCB 161/5 in 18 overs — won by 5 wickets, Ahmedabad, 31 May 2026.", "Kohli 75* off 42 — Player of the Match in the final.", "675 runs for the season, RCB's highest run-scorer; crossed 9,000 IPL runs.", "RCB became the third team to win consecutive IPL finals."] },
};
const SEASON_VIDEOS = {
  2016: [
    { id: "Q56t3WCSGPA", title: "The 113 off 50 vs Kings XI Punjab", source: "Syntax solver", category: "Best innings" },
  ],
  2025: [
    { id: "qaGfKnNrt2k", title: "The emotional title-winning moment", source: "India Today", category: "Winning moment" },
    { id: "WZPY3xVedQc", title: "Kohli reflects on the IPL 2025 win", source: "Royal Challengers Bengaluru", category: "Post-match" },
    { id: "xDr0AzK-BFU", title: "18 seasons, one dream fulfilled", source: "CNN-News18", category: "Season story" },
  ],
  2026: [
    { id: "ODxy6WcnJ88", title: "RCB vs GT — post-match celebrations", source: "Royal Challengers Bengaluru", category: "Winning celebrations" },
    { id: "D4qPBa3cm6U", title: "Kohli's 75* in the IPL 2026 final", source: "NewsX Live", category: "Best innings" },
  ],
};
const LOVE = [
  ["The journey", "Picked by RCB in 2008 as a 19-year-old U19 World Cup winner, he has played every single IPL season for one franchise."],
  ["Loyalty", "Through last-place finishes, three lost finals and endless rebuilds, he never left — a rarity in franchise sport."],
  ["The records", "Most IPL runs, most runs in a season, most IPL centuries — all in red and gold."],
  ["The fans", "“Ee Sala Cup Namde” — this year the cup is ours — became the chant of a fanbase that waited 18 years."],
  ["The evolution", "From the Dravid-Kallis era through Gayle and de Villiers to Faf, Patidar and a title-winning bowling attack."],
  ["The title", "2025: the wait ended. 2026: they did it again, with Kohli Player of the Match in the final."],
];
const LEGENDS = [["AB de Villiers", "2011–2021", "Partner in the 229 and 215* stands — the most famous duo in IPL history."], ["Chris Gayle", "2011–2017", "The Universe Boss; opened with Kohli in the 2011 and 2016 runs to the final."], ["Faf du Plessis", "2022–2024", "Captain and opening partner in the 2024 surge."], ["Rajat Patidar", "2025–", "Captain of the 2025 title-winning side."], ["Yuzvendra Chahal", "2014–2021", "Kohli's go-to spinner in the captaincy years."]];

function useSeasons() { return useContent("ipl_seasons", { sort: "year" }); }

function SeasonCard({ s }) {
  return (
    <motion.div key={s.year} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass rounded-lg border-rcb/30 bg-gradient-to-br from-rcb/15 to-transparent p-6 lg:p-10" data-testid={`season-card-${s.year}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="eyebrow">IPL season</p><p className="display text-7xl text-white">{s.year}</p></div>
        {s.champion && <span className="flex items-center gap-2 rounded-full bg-gold px-4 py-2 font-mono text-xs uppercase tracking-wider text-black"><Trophy size={14} /> Champions</span>}
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3 md:grid-cols-7">
        {[["Mat", s.matches], ["Runs", s.runs], ["HS", s.highest], ["Avg", s.average], ["SR", s.strike_rate], ["100s", s.hundreds], ["50s", s.fifties]].map(([k, v]) => (
          <div key={k}><p className="font-mono text-[10px] uppercase tracking-wider text-white/50">{k}</p><p className="font-display text-2xl text-white"><NV v={v} /></p></div>
        ))}
      </div>
      <p className="mt-5 text-sm text-white/70">RCB: <span className="text-white">{s.rcb_result}</span> {s.captain && <span className="ml-2 text-gold">· Captain</span>} {s.orange_cap_rank && <span className="ml-2 text-gold">· Run-scoring rank #{s.orange_cap_rank}{s.orange_cap_rank === 1 ? " (Orange Cap)" : ""}</span>}</p>
      {s.highlight && <p className="mt-3 font-serif text-xl italic text-white/80">{s.highlight}</p>}
      <Link to={`/rcb/season/${s.year}`} className="btn-gold mt-6" data-testid={`season-open-${s.year}`}>Open season page <ArrowRight size={14} /></Link>
    </motion.div>
  );
}

function SeasonChart({ items }) {
  return (
    <div className="h-80" data-testid="rcb-season-chart"><ResponsiveContainer><ComposedChart data={items}><CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} /><XAxis dataKey="year" {...AXIS} stroke="#a1a1aa" /><YAxis yAxisId="l" {...AXIS} stroke="#a1a1aa" /><YAxis yAxisId="r" orientation="right" {...AXIS} stroke="#a1a1aa" /><Tooltip content={<ChartTip />} cursor={{ fill: "rgba(212,175,55,0.06)" }} /><Legend wrapperStyle={{ fontSize: 11 }} />
      <Bar yAxisId="l" dataKey="runs" name="Runs" fill="#D11920" radius={[3, 3, 0, 0]} /><Line yAxisId="r" dataKey="strike_rate" name="Strike rate" stroke="#D4AF37" strokeWidth={2} dot={{ r: 3 }} connectNulls /><Line yAxisId="r" dataKey="average" name="Average" stroke="#f5f5f5" strokeDasharray="4 4" dot={false} connectNulls /></ComposedChart></ResponsiveContainer></div>
  );
}

function SeasonVideos({ year }) {
  const [activeVideo, setActiveVideo] = useState(null);
  const videos = SEASON_VIDEOS[year];

  if (!videos?.length) return null;

  return (
    <div className="mt-10" data-testid="season-videos">
      <p className="eyebrow">Watch the season</p>
      <h2 className="display mt-2 text-4xl">Highlights & innings</h2>
      <p className="mt-2 text-sm text-white/60">Choose a card to play the video here.</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <article key={video.id} className="overflow-hidden rounded-lg border border-gold/20 bg-black/40" data-testid={`season-video-${video.id}`}>
            {activeVideo === video.id ? (
              <div className="relative aspect-video bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
                  title={video.title}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  data-testid="season-video-player"
                />
                <button type="button" className="absolute right-2 top-2 rounded bg-black/80 px-3 py-1 text-xs text-white" onClick={() => setActiveVideo(null)} data-testid="season-video-stop">
                  Stop
                </button>
              </div>
            ) : (
              <button type="button" className="group relative block aspect-video w-full overflow-hidden bg-gradient-to-br from-rcb/70 via-black to-gold/30 text-left" onClick={() => setActiveVideo(video.id)} aria-label={`Play ${video.title}`} data-testid={`season-video-play-${video.id}`}>
                <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-65 transition-opacity group-hover:opacity-85" />
                <span className="absolute inset-0 grid place-items-center bg-black/20">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-gold text-black transition-transform group-hover:scale-110"><Play size={22} fill="currentColor" /></span>
                </span>
              </button>
            )}
            <div className="p-4">
              <p className="eyebrow">{video.source} · {video.category}</p>
              <p className="mt-2 font-display text-lg uppercase text-white">{video.title}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function RCBLegacy() {
  const q = useSeasons();
  const cap = useContent("captaincy");
  const [year, setYear] = useState(2016);
  const sel = q.items.find((s) => s.year === year);
  const rcbCap = cap.items.find((c) => c.id === "cap-rcb");
  return (
    <div className="rcb-theme" data-testid="rcb-page">
      <PageHero eyebrow="Red. Black. Gold. 18." title={<>Royal Challengers Bangalore — <span className="gold-text">the legacy of 18</span></>} subtitle="Renamed Royal Challengers Bengaluru in 2024. Nineteen seasons. One franchise. Two titles." image={IMG.rcb} tone="rcb">
        <Particles color="209,25,32" count={50} />
      </PageHero>
      <Section>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[["Seasons", 19], ["IPL runs", 9336], ["Hundreds", 8], ["Fifties", 63, "through 2025"], ["Titles", 2], ["Orange Caps", 2]].map(([l, v, h]) => <Stat key={l} label={l} value={v} accent="text-gold" hint={h} testid={`rcb-stat-${l.toLowerCase().replace(/\s/g, "-")}`} />)}
        </div>
        <p className="mt-4 text-xs text-white/50">Joined 2008 (U19 draft) · IPL debut 18 April 2008 vs KKR, Bengaluru — the first match in IPL history.</p>
      </Section>
      <Section eyebrow="Season by season" title="Every season in red">
        {q.isLoading ? <SkeletonGrid n={1} h="h-72" /> : (<>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" data-testid="season-selector">
            {q.items.map((s) => <button key={s.year} role="tab" aria-selected={year === s.year} data-active={year === s.year} onClick={() => setYear(s.year)} className={`chip ${s.champion ? "!border-gold/60" : ""}`} data-testid={`season-chip-${s.year}`}>{s.year}{s.champion ? " ★" : ""}</button>)}
          </div>
          <AnimatePresence mode="wait">{sel && <SeasonCard s={sel} />}</AnimatePresence>
        </>)}
      </Section>
      <Section eyebrow="Seasons compared" title="Runs, average & strike rate"><div className="glass rounded-lg p-5"><SeasonChart items={q.items} /></div></Section>
      <Section>
        <div className="grid gap-5 lg:grid-cols-3">
          {[2016, 2025, 2026].map((y, i) => (
            <Reveal key={y} delay={i * 0.1}>
              <Link to={`/rcb/season/${y}`} className="group relative block h-80 overflow-hidden rounded-lg border border-gold/20" data-testid={`special-${y}`}>
                <img src={i === 0 ? IMG.crowd : IMG.rcb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-[#2a0205]/70 to-transparent" />
                <div className="absolute bottom-0 p-6"><p className="eyebrow">{SPECIAL[y].kicker}</p><p className="display mt-2 text-6xl gold-text">{y}</p></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>
      <Section eyebrow="A love story that lasted" title="RCB and Virat">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{LOVE.map(([h, d], i) => <Reveal key={h} delay={i * 0.06}><div className="h-full rounded-lg border border-rcb/25 bg-black/40 p-6 backdrop-blur"><p className="font-display text-5xl text-rcb/40">{String(i + 1).padStart(2, "0")}</p><p className="mt-2 font-display text-2xl uppercase text-white">{h}</p><p className="mt-2 text-sm text-white/70">{d}</p></div></Reveal>)}</div>
      </Section>
      <Section eyebrow="Brothers in red" title="Teammates & legendary partnerships">
        <div className="grid gap-4 md:grid-cols-5">{LEGENDS.map(([n, y, d]) => <div key={n} className="card-hover rounded-lg border border-white/10 bg-black/40 p-5"><p className="font-display text-xl uppercase text-white">{n}</p><p className="font-mono text-[10px] text-gold">{y}</p><p className="mt-2 text-xs text-white/60">{d}</p></div>)}</div>
        {rcbCap && <div className="mt-6 flex flex-wrap items-center gap-4 rounded-lg border border-gold/20 bg-black/40 p-6" data-testid="rcb-captaincy"><Crown className="text-gold" /><p className="text-white">RCB captaincy {rcbCap.span}: {rcbCap.matches} matches · {rcbCap.won} won · {rcbCap.lost} lost</p><StatusBadge status="Unverified" /><Link to="/captaincy" className="text-sm text-gold">Captaincy →</Link></div>}
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/jerseys" className="btn-gold">Jersey evolution</Link><Link to="/ipl" className="btn-gold">Full IPL stats</Link><a className="btn-gold" target="_blank" rel="noreferrer" href="https://www.youtube.com/@RoyalChallengersBengaluru">Official RCB videos <ExternalLink size={12} /></a></div>
      </Section>
    </div>
  );
}

export function RCBSeason() {
  const { year } = useParams();
  const y = Number(year);
  const q = useSeasons();
  const s = q.items.find((x) => x.year === y);
  const sp = SPECIAL[y];
  return (
    <div className="rcb-theme min-h-screen" data-testid={`season-page-${y}`}>
      <PageHero eyebrow={sp?.kicker || "IPL season"} title={<>{y} <span className="gold-text">{sp?.title || "season"}</span></>} subtitle={s?.rcb_result} image={y === 2025 || y === 2026 ? IMG["rcb-2025"] : IMG.ipl} tone="rcb" crumb={`Season ${y}`}>
        {sp && <Particles color="212,175,55" count={60} />}
      </PageHero>
      <Section>
        <Loadable q={q}>{!s ? <p className="text-white/70" data-testid="season-not-found">No season data for {year}. <Link to="/rcb" className="text-gold">Back to RCB</Link></p> : (<>
          <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {[["Matches", s.matches], ["Runs", s.runs], ["Highest", s.highest], ["Average", s.average, 2], ["Strike rate", s.strike_rate, 2], ["100s", s.hundreds], ["50s", s.fifties], ["Run rank", s.orange_cap_rank]].map(([l, v, d]) => <Stat key={l} label={l} value={v} decimals={d || 0} accent="text-gold" />)}
          </div>
          {[s.matches, s.highest, s.average, s.strike_rate, s.hundreds, s.fifties].some((value) => value === null || value === undefined) &&
            <p className="mt-4 text-xs text-white/50" data-testid="season-stats-note">Some season figures are not verified because complete match-by-match scorecards are unavailable; they are not estimated.</p>}
          {s.highlight && <p className="mt-8 max-w-3xl font-serif text-2xl italic text-white/85">{s.highlight}</p>}
          {sp && <div className="mt-10 space-y-3" data-testid="season-special">{sp.lines.map((l, i) => <Reveal key={i} delay={i * 0.08}><p className="flex gap-4 border-l-2 border-gold pl-5 text-lg text-white/90">{l}</p></Reveal>)}</div>}
          <SeasonVideos key={y} year={y} />
          <div className="mt-12 flex justify-between">
            {q.items.find((x) => x.year === y - 1) ? <Link to={`/rcb/season/${y - 1}`} className="btn-gold" data-testid="season-prev"><ArrowLeft size={14} /> {y - 1}</Link> : <span />}
            {q.items.find((x) => x.year === y + 1) && <Link to={`/rcb/season/${y + 1}`} className="btn-gold" data-testid="season-next">{y + 1} <ArrowRight size={14} /></Link>}
          </div>
        </>)}</Loadable>
      </Section>
    </div>
  );
}

export function IPLCareer() {
  const q = useSeasons();
  const rec = useContent("records", { category: "IPL" });
  return (
    <div data-testid="ipl-page">
      <PageHero eyebrow="Indian Premier League" title="The IPL's greatest run machine" subtitle="9,336 runs — every one of them for Royal Challengers." image={IMG.ipl} tone="rcb" />
      <Section eyebrow="Seasons" title="Season-wise statistics">
        <DataTable testid="ipl-table" rows={q.items} pageSize={20} loading={q.isLoading} error={q.error} defaultSort={{ key: "year", dir: 1 }}
          columns={[{ key: "year", label: "Season", render: (r) => <Link to={`/rcb/season/${r.year}`} className="font-display text-xl hover:text-gold">{r.year}</Link> }, { key: "matches", label: "Mat" }, { key: "runs", label: "Runs", render: (r) => <span className="font-display text-xl">{r.runs}</span> }, { key: "highest", label: "HS" }, { key: "average", label: "Avg" }, { key: "strike_rate", label: "SR" }, { key: "hundreds", label: "100" }, { key: "fifties", label: "50" }, { key: "captain", label: "Captain", render: (r) => (r.captain ? "Yes" : "—") }, { key: "rcb_result", label: "RCB result", className: "text-xs text-dim" }]}
          filters={[{ key: "captain", label: "Captain", options: ["true", "false"] }, { key: "champion", label: "Champion", options: ["true", "false"] }]} searchKeys={["rcb_result", "highlight", "year"]} />
        <div className="glass mt-6 rounded-lg p-5"><SeasonChart items={q.items} /></div>
      </Section>
      <Section eyebrow="Records" title="IPL records">
        <div className="grid gap-4 md:grid-cols-2">{rec.items.map((r) => <div key={r.id} className="glass rounded-lg p-5"><div className="flex justify-between"><p className="font-display text-xl uppercase">{r.record}</p><StatusBadge status={r.status} /></div><p className="mt-2 font-display text-3xl text-gold">{r.value}</p><p className="mt-1 text-sm text-dim">{r.explanation}</p></div>)}</div>
      </Section>
    </div>
  );
}
