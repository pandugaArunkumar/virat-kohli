import { useMemo, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, LineChart, Line } from "recharts";
import { PageHero, Section, Loadable, ChartTip, AXIS, PALETTE } from "@/components/common/kit";
import { useContent, IMG } from "@/lib/api";

const MODES = [["format", "Test vs ODI vs T20I vs IPL"], ["year", "Year vs year"], ["ipl", "IPL season vs season"], ["homeaway", "Home vs away"], ["chase", "Chasing vs batting first"], ["opp", "Opponent vs opponent"], ["captain", "Captain vs non-captain"], ["tour", "Tournament vs tournament"]];
const METRICS = [["runs", "Runs"], ["average", "Average"], ["strike_rate", "Strike rate"], ["hundreds", "Hundreds"], ["fifties", "Fifties"]];

const Chart = ({ data, bars, x = "name", h = "h-80" }) => (
  <div className={h}><ResponsiveContainer><BarChart data={data}><CartesianGrid stroke="rgb(var(--line)/0.05)" vertical={false} /><XAxis dataKey={x} {...AXIS} /><YAxis allowDecimals={false} {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Legend wrapperStyle={{ fontSize: 11 }} />
    {bars.map((b, i) => <Bar key={b} dataKey={b} fill={PALETTE[i]} radius={[3, 3, 0, 0]} animationDuration={700} />)}</BarChart></ResponsiveContainer></div>
);
const Pick = ({ value, set, options, testid }) => <select data-testid={testid} value={value} onChange={(e) => set(e.target.value)} className="field">{options.map((o) => <option key={o} value={o}>{o}</option>)}</select>;

export default function StatsLab() {
  const f = useContent("formats");
  const t = useContent("centuries");
  const s = useContent("ipl_seasons", { sort: "year" });
  const tours = useContent("tournaments", { sort: "year" });
  const [mode, setMode] = useState("format");
  const [metric, setMetric] = useState("runs");
  const ys = t.items.map((x) => x.year);
  const years = ys.length ? Array.from({ length: Math.max(...ys) - Math.min(...ys) + 1 }, (_, i) => Math.min(...ys) + i) : [];
  const [y1, setY1] = useState("2017"); const [y2, setY2] = useState("2023");
  const seasons = s.items.map((x) => String(x.year));
  const [s1, setS1] = useState("2016"); const [s2, setS2] = useState("2024");
  const opps = [...new Set(t.items.map((x) => x.opponent))].sort();
  const [o1, setO1] = useState("Australia"); const [o2, setO2] = useState("Sri Lanka");
  const [tourType, setTourType] = useState("ODI World Cup");

  const grp = (rows, fn, keys) => keys.map((k) => ({ name: k, Test: rows.filter((r) => fn(r) === k && r.format === "Test").length, ODI: rows.filter((r) => fn(r) === k && r.format === "ODI").length, T20I: rows.filter((r) => fn(r) === k && r.format === "T20I").length }));
  const view = useMemo(() => {
    const T = t.items;
    switch (mode) {
      case "format": return { data: f.items.filter((x) => x.id !== "fc").map((x) => ({ name: x.format, [METRICS.find((m) => m[0] === metric)[1]]: x[metric] })), bars: [METRICS.find((m) => m[0] === metric)[1]], note: "Career figures by format. Missing bars = figure not verified." };
      case "year": return { data: grp(T, (r) => String(r.year), [y1, y2]), bars: ["Test", "ODI", "T20I"], note: `Centuries scored in ${y1} vs ${y2}.`, extra: <LineChart data={years.map((y) => ({ name: y, Centuries: T.filter((r) => r.year === y).length }))}><XAxis dataKey="name" {...AXIS} /><YAxis {...AXIS} /><Tooltip content={<ChartTip />} /><Line dataKey="Centuries" stroke="#D4AF37" strokeWidth={2} /></LineChart> };
      case "ipl": return { data: s.items.filter((x) => [s1, s2].includes(String(x.year))).map((x) => ({ name: String(x.year), Runs: x.runs, "Strike rate": x.strike_rate, Average: x.average })), bars: ["Runs", "Strike rate", "Average"], note: "IPL seasons side by side.", extra: <LineChart data={s.items}><XAxis dataKey="year" {...AXIS} /><YAxis {...AXIS} /><Tooltip content={<ChartTip />} /><Line dataKey="runs" name="Runs" stroke="#D11920" strokeWidth={2} /></LineChart> };
      case "homeaway": return { data: grp(T, (r) => r.home_away, ["Home", "Away", "Neutral"]), bars: ["Test", "ODI", "T20I"], note: "International centuries by venue type." };
      case "chase": { const L = T.filter((r) => r.format !== "Test"); return { data: ["Batting first", "Chasing"].map((k) => ({ name: k, Centuries: L.filter((r) => (k === "Chasing") === r.chasing).length, "In wins": L.filter((r) => (k === "Chasing") === r.chasing && r.won).length })), bars: ["Centuries", "In wins"], note: "ODI & T20I centuries by innings." }; }
      case "opp": return { data: grp(T, (r) => r.opponent, [o1, o2]), bars: ["Test", "ODI", "T20I"], note: `Centuries vs ${o1} and ${o2}.` };
      case "captain": return { data: grp(T, (r) => (r.captain ? "As captain" : "Not captain"), ["As captain", "Not captain"]), bars: ["Test", "ODI", "T20I"], note: "Centuries with and without the captaincy." };
      case "tour": return { data: tours.items.filter((x) => x.type === tourType).map((x) => ({ name: String(x.year), Runs: x.runs, Hundreds: x.hundreds, Fifties: x.fifties })), bars: ["Runs"], note: `${tourType}: runs per edition.` };
      default: return { data: [], bars: [] };
    }
  }, [mode, metric, t.items, f.items, s.items, tours.items, y1, y2, s1, s2, o1, o2, tourType]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div data-testid="stats-lab-page">
      <PageHero eyebrow="Statistics comparison lab" title="Run the numbers" subtitle="Interactive comparisons, computed live from the verified archive." image={IMG.eden} tone="india" />
      <Section>
        <div className="mb-6 flex flex-wrap gap-2" role="tablist">{MODES.map(([k, l]) => <button key={k} role="tab" aria-selected={mode === k} data-active={mode === k} onClick={() => setMode(k)} className="chip" data-testid={`lab-mode-${k}`}>{l}</button>)}</div>
        <div className="mb-6 flex flex-wrap gap-3" data-testid="lab-controls">
          {mode === "format" && <select data-testid="lab-metric" value={metric} onChange={(e) => setMetric(e.target.value)} className="field">{METRICS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>}
          {mode === "year" && <><Pick testid="lab-y1" value={y1} set={setY1} options={years.map(String)} /><Pick testid="lab-y2" value={y2} set={setY2} options={years.map(String)} /></>}
          {mode === "ipl" && <><Pick testid="lab-s1" value={s1} set={setS1} options={seasons} /><Pick testid="lab-s2" value={s2} set={setS2} options={seasons} /></>}
          {mode === "opp" && <><Pick testid="lab-o1" value={o1} set={setO1} options={opps} /><Pick testid="lab-o2" value={o2} set={setO2} options={opps} /></>}
          {mode === "tour" && <Pick testid="lab-tour" value={tourType} set={setTourType} options={["ODI World Cup", "T20 World Cup", "Champions Trophy", "Asia Cup"]} />}
        </div>
        <Loadable q={t}>
          <div className="glass rounded-lg p-5" data-testid="lab-chart"><p className="eyebrow mb-4">{view.note}</p><Chart data={view.data} bars={view.bars} /></div>
          {view.extra && <div className="glass mt-5 rounded-lg p-5"><p className="eyebrow mb-4">Trend</p><div className="h-60"><ResponsiveContainer>{view.extra}</ResponsiveContainer></div></div>}
        </Loadable>
      </Section>
    </div>
  );
}
