import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import DataTable from "@/components/common/DataTable";
import Particles from "@/components/common/Particles";
import { PageHero, Section, Reveal, ChartTip, AXIS, PALETTE, ResultBadge, SourceLink, BookmarkBtn, NV } from "@/components/common/kit";
import { useContent, IMG, countBy, fmtDate } from "@/lib/api";

const MILESTONES = [1, 10, 25, 40, 50, 60, 70, 75, 80, 86];
const bm = (t) => ({ item_id: t.id, title: `${t.score} vs ${t.opponent} (${t.format}, ${t.year})`, route: "/centuries", kind: "century" });

export function CenturyCharts({ rows }) {
  const years = useMemo(() => {
    const m = {};
    rows.forEach((r) => { m[r.year] = m[r.year] || { name: r.year, Test: 0, ODI: 0, T20I: 0 }; m[r.year][r.format] += 1; });
    return Object.values(m).sort((a, b) => a.name - b.name);
  }, [rows]);
  const charts = [["By format", countBy(rows, (r) => r.format)], ["Home vs away", countBy(rows, (r) => r.home_away)], ["Won / lost / other", countBy(rows, (r) => (r.won ? "Won" : r.result.startsWith("Lost") ? "Lost" : "Drawn/Tied"))]];
  return (
    <div className="space-y-5" data-testid="century-charts">
      <div className="glass rounded-lg p-5"><p className="eyebrow mb-4">Centuries by year & format</p>
        <div className="h-72"><ResponsiveContainer><BarChart data={years}><CartesianGrid stroke="rgb(var(--line)/0.05)" vertical={false} /><XAxis dataKey="name" {...AXIS} /><YAxis allowDecimals={false} {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Test" stackId="a" fill="#f5f5f5" /><Bar dataKey="ODI" stackId="a" fill="#D4AF37" /><Bar dataKey="T20I" stackId="a" fill="#D11920" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
      <div className="grid gap-5 md:grid-cols-3">
        {charts.map(([t, d]) => (
          <div key={t} className="glass rounded-lg p-5"><p className="eyebrow mb-2">{t}</p>
            <div className="h-52"><ResponsiveContainer><PieChart><Pie data={d} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>{d.map((_, i) => <Cell key={i} fill={PALETTE[i]} />)}</Pie><Tooltip content={<ChartTip />} /></PieChart></ResponsiveContainer></div>
            <div className="flex flex-wrap justify-center gap-3 font-mono text-[11px]">{d.map((x, i) => <span key={x.name} style={{ color: PALETTE[i] }}>{x.name} {x.value}</span>)}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {[["By opponent", countBy(rows, (r) => r.opponent)], ["By host country", countBy(rows, (r) => r.country)]].map(([t, d]) => (
          <div key={t} className="glass rounded-lg p-5"><p className="eyebrow mb-4">{t}</p>
            <div className="h-72"><ResponsiveContainer><BarChart data={d.sort((a, b) => b.value - a.value)} layout="vertical"><XAxis type="number" allowDecimals={false} {...AXIS} /><YAxis type="category" dataKey="name" width={110} {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Bar dataKey="value" name="Centuries" fill="#D4AF37" radius={[0, 3, 3, 0]} /></BarChart></ResponsiveContainer></div></div>
        ))}
      </div>
    </div>
  );
}

export default function Centuries() {
  const q = useContent("centuries", { sort: "overall_no" });
  const [sel, setSel] = useState(null);
  const [params, setParams] = useSearchParams();
  const rows = q.items;
  useEffect(() => { const id = params.get("id"); if (id && rows.length) setSel(rows.find((r) => r.id === id) || null); }, [params, rows]);
  const close = () => { setSel(null); if (params.get("id")) { params.delete("id"); setParams(params, { replace: true }); } };
  const counts = countBy(rows, (r) => r.format);
  const cols = [
    { key: "overall_no", label: "#", render: (r) => <span className="font-display text-xl text-gold">{r.overall_no}</span> },
    { key: "format", label: "Format", render: (r) => <span className="chip">{r.format} #{r.format_no}</span> },
    { key: "runs", label: "Runs", render: (r) => <span className="font-display text-2xl">{r.score}</span> },
    { key: "balls", label: "Balls", render: (r) => <NV v={r.balls} /> },
    { key: "strike_rate", label: "SR", render: (r) => <NV v={r.strike_rate} /> },
    { key: "fours", label: "4s/6s", sortable: false, render: (r) => (r.fours != null ? `${r.fours}/${r.sixes}` : <NV v={null} />) },
    { key: "opponent", label: "Opponent" },
    { key: "venue", label: "Venue", className: "max-w-[200px] text-dim" },
    { key: "date", label: "Date", render: (r) => <span className="font-mono text-xs">{fmtDate(r.date)}</span> },
    { key: "result", label: "Result", render: (r) => <ResultBadge r={r.result} /> },
    { key: "competition", label: "Competition", className: "text-xs text-dim" },
    { key: "bm", label: "", sortable: false, render: (r) => <BookmarkBtn item={bm(r)} /> },
  ];
  const filters = [
    { key: "format", label: "Format" }, { key: "year", label: "Year" }, { key: "opponent", label: "Opponent" }, { key: "country", label: "Country" },
    { key: "res", label: "Result", options: ["Won", "Lost", "Drawn/Tied"], fn: (r, v) => (v === "Won" ? r.won : v === "Lost" ? r.result.startsWith("Lost") : !r.won && !r.result.startsWith("Lost")) },
    { key: "competition", label: "Tournament" }, { key: "home_away", label: "Home/Away" },
  ];
  return (
    <div data-testid="centuries-page">
      <PageHero eyebrow="The 100 Club" title="Every century, every story" subtitle={`${rows.length || "…"} international hundreds — ${counts.map((c) => `${c.value} ${c.name}`).join(" · ")}.`} image={IMG.eden}>
        <Particles count={40} />
      </PageHero>
      <Section eyebrow="Milestones" title="Hundreds that marked history">
        <div className="flex snap-x gap-4 overflow-x-auto pb-4" data-testid="century-milestones">
          {MILESTONES.map((n) => rows.find((r) => r.overall_no === n)).filter(Boolean).map((r, i) => (
            <Reveal key={r.id} delay={i * 0.05}>
              <button onClick={() => setSel(r)} data-testid={`milestone-${r.overall_no}`} className="card-hover glass w-56 shrink-0 snap-start rounded-lg p-5 text-left">
                <p className="eyebrow">{r.overall_no === 1 ? "1st" : `${r.overall_no}th`} century</p>
                <p className="mt-3 font-display text-5xl gold-text">{r.score}</p>
                <p className="mt-2 text-sm">vs {r.opponent}</p><p className="text-xs text-dim">{r.format} · {r.year}</p>
              </button>
            </Reveal>
          ))}
        </div>
      </Section>
      <Section eyebrow="The archive" title="Search the 100 Club">
        <p className="-mt-6 mb-6 max-w-3xl text-sm text-dim">List, dates, venues, results and strike rates are taken from the official records (ESPNcricinfo / Wikipedia century list). ODI & T20I balls are derived from the published strike rate. Boundary counts are shown only where we verified them.</p>
        <DataTable testid="centuries-table" rows={rows} columns={cols} filters={filters} searchKeys={["opponent", "venue", "competition", "score", "story"]} placeholder="Search opponent, venue, competition…" loading={q.isLoading} error={q.error} onRow={setSel} />
      </Section>
      <Section eyebrow="Distribution" title="Where the hundreds came from"><CenturyCharts rows={rows} /></Section>
      <Dialog open={!!sel} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-w-xl border-gold/30 bg-[#0b0b0b]" data-testid="century-modal">
          {sel && <>
            <p className="eyebrow">Century #{sel.overall_no} · {sel.format} #{sel.format_no}</p>
            <DialogTitle className="display text-6xl gold-text">{sel.score}</DialogTitle>
            <DialogDescription className="text-base text-ink">vs {sel.opponent} · {sel.venue} · {fmtDate(sel.date)}</DialogDescription>
            <div className="grid grid-cols-4 gap-3 font-mono text-xs">
              {[["Balls", sel.balls], ["SR", sel.strike_rate], ["Pos", sel.position], ["Inns", sel.innings]].map(([k, v]) => <div key={k} className="glass rounded p-3"><p className="text-dim">{k}</p><p className="mt-1 text-base"><NV v={v} /></p></div>)}
            </div>
            <p className="text-sm"><ResultBadge r={sel.result} /> · {sel.competition} {sel.potm && "· Player of the Match"} {sel.captain && "· Captain"} {sel.chasing && "· In a chase"}</p>
            {sel.story && <p className="font-serif text-xl italic text-ink/80">{sel.story}</p>}
            <div className="flex items-center gap-4"><SourceLink href={sel.source} label="Official scorecard" /><BookmarkBtn item={bm(sel)} /></div>
          </>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
