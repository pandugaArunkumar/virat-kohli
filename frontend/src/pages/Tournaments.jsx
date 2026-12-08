import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import { Trophy, Award } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import { PageHero, Section, Reveal, Stat, Loadable, ChartTip, AXIS, NV } from "@/components/common/kit";
import { useContent, IMG } from "@/lib/api";

const COLS = [
  { key: "year", label: "Year", render: (r) => <span className="font-display text-2xl">{r.year}</span> },
  { key: "host", label: "Host", className: "text-dim" },
  { key: "matches", label: "Mat", render: (r) => <NV v={r.matches} /> },
  { key: "runs", label: "Runs", render: (r) => <span className="font-display text-xl text-gold"><NV v={r.runs} /></span> },
  { key: "highest", label: "HS", render: (r) => <NV v={r.highest} /> },
  { key: "average", label: "Avg", render: (r) => <NV v={r.average} /> },
  { key: "strike_rate", label: "SR", render: (r) => <NV v={r.strike_rate} /> },
  { key: "hundreds", label: "100", render: (r) => <NV v={r.hundreds} /> },
  { key: "fifties", label: "50", render: (r) => <NV v={r.fifties} /> },
  { key: "team_result", label: "India", render: (r) => <span className={r.team_result === "Champions" ? "font-mono text-xs uppercase text-gold" : "text-xs text-dim"}>{r.team_result}</span> },
  { key: "key", label: "Key innings", sortable: false, className: "max-w-[260px] text-xs text-dim" },
  { key: "awards", label: "Awards", sortable: false, className: "text-xs text-gold" },
];

function Edition({ type, title, testid }) {
  const q = useContent("tournaments", { type, sort: "year" });
  const total = q.items.reduce((a, x) => a + (x.runs || 0), 0);
  return (
    <Section eyebrow={type} title={title} id={testid}>
      <Loadable q={q}>
        <div className="mb-6 grid gap-3 sm:grid-cols-4" data-testid={`${testid}-summary`}>
          <Stat label="Editions" value={q.items.length} />
          <Stat label="Runs (listed editions)" value={total || null} accent="text-gold" />
          <Stat label="Titles" value={q.items.filter((x) => x.team_result === "Champions").length} accent="text-gold" />
          <Stat label="Player of the Tournament" value={q.items.filter((x) => (x.awards || "").includes("Tournament")).length} />
        </div>
        <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {q.items.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.05}>
              <div className={`card-hover h-full rounded-lg border p-5 ${e.team_result === "Champions" ? "border-gold/50 bg-gradient-to-br from-gold/15 to-transparent" : "glass"}`} data-testid={`edition-${e.id}`}>
                <div className="flex items-center justify-between"><span className="display text-4xl">{e.year}</span>{e.team_result === "Champions" && <Trophy className="text-gold" size={20} />}</div>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-dim">{e.host} · {e.team_result}</p>
                <p className="mt-4 font-display text-3xl text-gold"><NV v={e.runs} /> <span className="text-sm text-dim">runs</span></p>
                <p className="mt-2 text-sm text-ink/80">{e.key}</p>
                {e.awards && <p className="mt-3 flex items-center gap-2 text-xs text-gold"><Award size={12} /> {e.awards}</p>}
              </div>
            </Reveal>
          ))}
        </div>
        <div className="glass mb-6 rounded-lg p-5"><div className="h-56"><ResponsiveContainer><BarChart data={q.items}><CartesianGrid stroke="rgb(var(--line)/0.05)" vertical={false} /><XAxis dataKey="year" {...AXIS} /><YAxis {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Bar dataKey="runs" name="Runs" radius={[3, 3, 0, 0]}>{q.items.map((e) => <Cell key={e.id} fill={e.team_result === "Champions" ? "#D4AF37" : "#3b82f6"} />)}</Bar></BarChart></ResponsiveContainer></div><p className="text-xs text-dim">Gold = India won the title.</p></div>
        <DataTable testid={`${testid}-table`} rows={q.items} columns={COLS} searchKeys={["host", "key", "team_result", "year"]} filters={[{ key: "team_result", label: "Result" }]} />
      </Loadable>
    </Section>
  );
}

export function WorldCups() {
  return (
    <div className="india-glow" data-testid="world-cups-page">
      <PageHero eyebrow="ICC World Cups" title="Written in world-cup gold" subtitle="2011 champion. 2023 Player of the Tournament with a record 765 runs. 2024 T20 World Cup final hero." image={IMG.parade} tone="india" />
      <Section>
        <div className="grid gap-5 lg:grid-cols-3">
          {[["2011", "World Cup champions", "100* on WC debut; 35 in the final at Wankhede. Carried Tendulkar on his shoulders."], ["2023", "765 runs — a record", "Three hundreds incl. the 50th ODI century in the semi-final. Player of the Tournament."], ["2024", "76 in the final", "Player of the Match vs South Africa at Bridgetown; retired from T20Is as a world champion."]].map(([y, t, d], i) => (
            <Reveal key={y} delay={i * 0.1}><div className="relative h-full overflow-hidden rounded-lg border border-gold/30 bg-gradient-to-b from-india/30 to-transparent p-8" data-testid={`wc-highlight-${y}`}><span className="display absolute -right-4 -top-6 text-[9rem] text-line/5">{y}</span><p className="eyebrow">{y}</p><p className="display mt-3 text-3xl">{t}</p><p className="mt-3 text-sm text-ink/80">{d}</p></div></Reveal>
          ))}
        </div>
      </Section>
      <Edition type="ODI World Cup" title="ODI World Cup" testid="odi-wc" />
      <Edition type="T20 World Cup" title="T20 World Cup" testid="t20-wc" />
      <Edition type="Champions Trophy" title="ICC Champions Trophy" testid="ct" />
    </div>
  );
}

export function AsiaCup() {
  return (
    <div data-testid="asia-cup-page">
      <PageHero eyebrow="Asia Cup archive" title="Kings of the continent" subtitle="183 vs Pakistan in 2012. 122* vs Afghanistan in 2022. 122* vs Pakistan in 2023." image={IMG.asiacup} tone="india" />
      <Edition type="Asia Cup" title="Every edition — ODI & T20I" testid="asia" />
    </div>
  );
}

export function ICCEvents() {
  const q = useContent("tournaments", { sort: "year" });
  const icc = q.items.filter((t) => t.type !== "Asia Cup");
  return (
    <div data-testid="icc-events-page">
      <PageHero eyebrow="All ICC events" title="The ICC timeline" subtitle="U19 World Cup, ODI & T20 World Cups, Champions Trophy and the World Test Championship." image={IMG.achievements} />
      <Section>
        <Loadable q={q}>
          <div className="mb-6 grid gap-3 sm:grid-cols-4">
            <Stat label="ICC events played" value={icc.length} />
            <Stat label="ICC titles (incl. U19)" value={icc.filter((t) => t.team_result === "Champions").length} accent="text-gold" />
            <Stat label="Finals reached" value={icc.filter((t) => ["Champions", "Runners-up"].includes(t.team_result)).length} />
            <Stat label="Tournament MVP awards" value={icc.filter((t) => (t.awards || "").includes("Tournament")).length} accent="text-gold" />
          </div>
          <ol className="relative space-y-4 border-l border-gold/30 pl-8" data-testid="icc-timeline">
            {icc.map((t) => (
              <li key={t.id} className="relative"><span className={`absolute -left-[38px] top-3 h-3 w-3 rounded-full ${t.team_result === "Champions" ? "bg-gold" : "border border-gold bg-base"}`} />
                <div className="glass card-hover flex flex-wrap items-center justify-between gap-4 rounded-lg p-5">
                  <div><p className="font-mono text-xs text-gold">{t.year} · {t.type}</p><p className="font-display text-xl uppercase">{t.host}</p><p className="text-sm text-dim">{t.key}</p></div>
                  <div className="text-right"><p className="font-display text-2xl"><NV v={t.runs} /> runs</p><p className={`font-mono text-xs uppercase ${t.team_result === "Champions" ? "text-gold" : "text-dim"}`}>{t.team_result}</p></div>
                </div>
              </li>
            ))}
          </ol>
        </Loadable>
      </Section>
    </div>
  );
}

export function Domestic() {
  const f = useContent("formats");
  const d = useContent("domestic");
  const fc = f.items.find((x) => x.id === "fc");
  return (
    <div data-testid="domestic-page">
      <PageHero eyebrow="Domestic cricket" title="Delhi's own" subtitle="Ranji Trophy, Vijay Hazare, Syed Mushtaq Ali — and the U19 road to the world title." image={IMG.umesh} />
      <Section eyebrow="First-class career (incl. Tests)" title="By the numbers">
        <Loadable q={f}>{fc && <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">{[["Matches", fc.matches], ["Runs", fc.runs], ["Highest", fc.highest], ["Average", fc.average, 2], ["100s", fc.hundreds], ["50s", fc.fifties]].map(([l, v, dd]) => <Stat key={l} label={l} value={v} decimals={dd || 0} />)}</div>}</Loadable>
        <p className="mt-4 max-w-3xl text-sm text-dim">Competition-specific splits (Ranji Trophy only, Vijay Hazare, Syed Mushtaq Ali) are incomplete in public sources and are therefore not shown as numbers. View the live record on <a href="https://www.espncricinfo.com/cricketers/virat-kohli-253802" target="_blank" rel="noreferrer" className="text-gold">ESPNcricinfo</a>.</p>
      </Section>
      <Section eyebrow="Timeline" title="Domestic career">
        <Loadable q={d}><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{d.items.map((x) => <div key={x.id} className="glass card-hover rounded-lg p-6" data-testid={`domestic-${x.id}`}><p className="font-display text-3xl text-gold">{x.year}</p><p className="mt-2 font-display text-xl uppercase">{x.heading}</p><p className="mt-2 text-sm text-dim">{x.detail}</p></div>)}</div></Loadable>
      </Section>
    </div>
  );
}
