import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import DataTable from "@/components/common/DataTable";
import { PageHero, Section, ChartTip, AXIS, ResultBadge, NV, BookmarkBtn, Stat } from "@/components/common/kit";
import { useContent, IMG, fmtDate, countBy } from "@/lib/api";

const bm = (r) => ({ item_id: r.id, title: `${r.score} vs ${r.opponent} (${r.format}, ${r.year})`, route: "/matches", kind: "innings" });
const base = [
  { key: "date", label: "Date", render: (r) => <span className="font-mono text-xs">{fmtDate(r.date)}</span> },
  { key: "format", label: "Format", render: (r) => <span className="chip">{r.format}</span> },
  { key: "runs", label: "Runs", render: (r) => <span className="font-display text-2xl">{r.score}</span> },
  { key: "balls", label: "Balls", render: (r) => <NV v={r.balls} /> },
  { key: "strike_rate", label: "SR", render: (r) => <NV v={r.strike_rate} /> },
  { key: "opponent", label: "Opponent" },
  { key: "venue", label: "Venue", className: "text-dim" },
  { key: "competition", label: "Tournament", className: "text-xs text-dim" },
  { key: "result", label: "Result", render: (r) => <ResultBadge r={r.result} /> },
];

export function HalfCenturies() {
  const q = useContent("fifties", { kind: "fifty" });
  const f = useContent("formats");
  const total = f.items.filter((x) => ["test", "odi", "t20i"].includes(x.id)).reduce((a, x) => a + x.fifties, 0);
  return (
    <div data-testid="fifties-page">
      <PageHero eyebrow="The half-century archive" title="Fifty shades of gold" subtitle="The fifties that won World Cup knockouts, rescued chases and silenced stadiums." image={IMG.flag} tone="india" />
      <Section>
        <div className="mb-8 grid gap-3 sm:grid-cols-4">
          <Stat label="International fifties" value={total || null} accent="gold-text" />
          {f.items.filter((x) => ["test", "odi", "t20i"].includes(x.id)).map((x) => <Stat key={x.id} label={`${x.format} fifties`} value={x.fifties} />)}
        </div>
        <p className="mb-6 max-w-3xl rounded-md border border-orange-500/30 bg-orange-500/5 p-4 text-sm text-orange-200/90" data-testid="fifties-coverage-note">
          Curated archive: {q.total} landmark half-centuries are listed so far out of {total || "…"} international fifties plus 63 IPL fifties. Every entry is hand-verified; remaining innings are added through the data-management panel rather than estimated.
        </p>
        <DataTable testid="fifties-table" rows={q.items} columns={[...base, { key: "context", label: "Context", sortable: false, className: "max-w-[240px] text-xs text-dim" }, { key: "bm", label: "", sortable: false, render: (r) => <BookmarkBtn item={bm(r)} /> }]}
          filters={[{ key: "format", label: "Format" }, { key: "year", label: "Year" }, { key: "opponent", label: "Opponent" }, { key: "result", label: "Result" }]} searchKeys={["opponent", "venue", "competition", "context"]} loading={q.isLoading} error={q.error} />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="glass rounded-lg p-5"><p className="eyebrow mb-4">Runs vs strike rate</p>
            <div className="h-64"><ResponsiveContainer><ScatterChart><CartesianGrid stroke="rgb(var(--line)/0.05)" /><XAxis dataKey="runs" name="Runs" {...AXIS} /><YAxis dataKey="strike_rate" name="SR" {...AXIS} /><ZAxis range={[60, 60]} /><Tooltip content={<ChartTip />} /><Scatter data={q.items.filter((r) => r.strike_rate)} fill="#D4AF37" /></ScatterChart></ResponsiveContainer></div></div>
          <div className="glass rounded-lg p-5"><p className="eyebrow mb-4">Listed fifties by opponent</p>
            <div className="h-64"><ResponsiveContainer><BarChart data={countBy(q.items, (r) => r.opponent)}><XAxis dataKey="name" {...AXIS} interval={0} angle={-30} textAnchor="end" height={70} /><YAxis allowDecimals={false} {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Bar dataKey="value" name="Fifties" fill="#3b82f6" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        </div>
      </Section>
    </div>
  );
}

export function MatchArchive() {
  const q = useContent("innings", { sort: "date", order: "desc" });
  return (
    <div data-testid="matches-page">
      <PageHero eyebrow="Match archive" title="Every big night, on record" subtitle="Centuries, fifties and landmark innings across Test, ODI, T20I and IPL — searchable, sortable, paginated." image={IMG.crowd} />
      <Section>
        <p className="mb-6 max-w-3xl text-sm text-dim">This archive holds {q.total || "…"} verified innings records (all {"86"} international centuries plus curated landmark innings). For his complete ball-by-ball match list, each row links to the official scorecard where available, and the full innings list is on <a className="text-gold" target="_blank" rel="noreferrer" href="https://stats.espncricinfo.com/ci/engine/player/253802.html?class=11;template=results;type=batting;view=innings">ESPNcricinfo Statsguru</a>.</p>
        <DataTable testid="matches-table" rows={q.items} pageSize={20}
          columns={[...base, { key: "kind", label: "Type", render: (r) => <span className={`chip ${r.kind === "century" ? "!border-gold !text-gold" : ""}`}>{r.kind}</span> },
            { key: "src", label: "Scorecard", sortable: false, render: (r) => (r.source ? <a href={r.source} target="_blank" rel="noreferrer" className="font-mono text-[10px] uppercase text-gold">Open</a> : <span className="text-[10px] text-dim">—</span>) },
            { key: "bm", label: "", sortable: false, render: (r) => <BookmarkBtn item={bm(r)} /> }]}
          filters={[{ key: "format", label: "Format" }, { key: "year", label: "Year" }, { key: "opponent", label: "Opponent" }, { key: "competition", label: "Tournament" }, { key: "result", label: "Result" }, { key: "kind", label: "Type" },
            { key: "runsband", label: "Runs", options: ["100+", "50–99", "<50"], fn: (r, v) => (v === "100+" ? r.runs >= 100 : v === "50–99" ? r.runs >= 50 && r.runs < 100 : r.runs < 50) },
            { key: "mw", label: "Match-winning", options: ["Won", "Not won"], fn: (r, v) => (v === "Won" ? r.won : !r.won) }]}
          searchKeys={["opponent", "venue", "competition", "context", "score"]} loading={q.isLoading} error={q.error} />
      </Section>
    </div>
  );
}
