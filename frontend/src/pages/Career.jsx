import { Link } from "react-router-dom";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";
import { ExternalLink } from "lucide-react";
import { PageHero, Section, Stat, Reveal, Loadable, ChartTip, AXIS, PALETTE, ResultBadge, SourceLink } from "@/components/common/kit";
import { useContent, IMG, countBy, fmtDate } from "@/lib/api";

const CLASS = { test: 1, odi: 2, t20i: 3 };
const SG = (fmt, view) => `https://stats.espncricinfo.com/ci/engine/player/253802.html?class=${CLASS[fmt]};template=results;type=batting;view=${view}`;
const FMT_INFO = {
  test: { title: "Test cricket", sub: "123 Tests. 30 centuries. Seven double hundreds. India's most successful Test captain.", img: IMG.stumps, tone: "dark", caps: "cap-test",
    extras: [["Border–Gavaskar Trophy", "692 runs in 2014–15 incl. twin tons at Adelaide; 123 at Perth 2018; 100* at Perth 2024 in his final tour."], ["England", "From 134 runs in 2014 to 593 in 2018 (149 at Edgbaston, 97 & 103 at Trent Bridge)."], ["South Africa", "119 at the Wanderers (2013), 153 at Centurion (2018), 254* at Pune (2019)."], ["New Zealand", "105* at Wellington (2014) and 211 at Indore (2016)."], ["Sri Lanka", "Four centuries incl. 243 at Delhi and 213 at Nagpur in 2017."], ["West Indies", "Maiden double century, 200 at North Sound (2016); 121 in his 500th international (2023)."]] },
  odi: { title: "One Day Internationals", sub: "The format he redefined: 55 centuries — the most in history — and still counting.", img: IMG.eden, tone: "india", caps: "cap-odi",
    extras: [["50th ODI century", "117 vs New Zealand, World Cup semi-final, Wankhede, 15 Nov 2023 — passing Sachin Tendulkar's 49."], ["Century milestones", "1st: 107 vs SL (2009) · 25th: Canberra 2016 · 40th: Nagpur 2019 · 50th: Mumbai 2023 · 55th: Thiruvananthapuram 2026."], ["World Cup record", "765 runs in 2023, the most in any single edition."], ["Chasing", "See the Chase Master page for centuries in successful chases, computed from the verified century list."]] },
  t20i: { title: "T20 Internationals", sub: "4,188 runs at 48.69 — and a farewell with the world title in Barbados.", img: IMG.flag, tone: "india", caps: "cap-t20i",
    extras: [["Retirement", "Announced on 29 June 2024 after Player of the Match in the T20 World Cup final."], ["T20 World Cup", "1,292 runs across six editions; Player of the Tournament in 2014 and 2016."], ["Maiden hundred", "122* vs Afghanistan, Dubai, Asia Cup 2022."], ["Best innings", "82* vs Pakistan (MCG 2022), 82* vs Australia (Mohali 2016), 89* vs WI (Wankhede 2016)."]] },
};

export function FormatPage({ fmt }) {
  const info = FMT_INFO[fmt];
  const f = useContent("formats");
  const tons = useContent("centuries", { format: fmt === "t20i" ? "T20I" : fmt === "odi" ? "ODI" : "Test" });
  const cap = useContent("captaincy");
  const s = f.items.find((x) => x.id === fmt);
  const c = cap.items.find((x) => x.id === info.caps);
  const byYear = countBy(tons.items, (t) => t.year);
  const byOpp = countBy(tons.items, (t) => t.opponent).sort((a, b) => b.value - a.value);
  const ha = countBy(tons.items, (t) => t.home_away);
  return (
    <div data-testid={`format-page-${fmt}`}>
      <PageHero eyebrow={s?.status || "Format"} title={info.title} subtitle={info.sub} image={info.img} tone={info.tone} />
      <Section eyebrow="Career summary" title="Batting">
        <Loadable q={f}>{s && (
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[["Matches", s.matches], ["Innings", s.innings], ["Runs", s.runs], ["Highest", s.highest], ["Average", s.average, 2], ["Strike rate", s.strike_rate, 2], ["100s", s.hundreds], ["50s", s.fifties], ["Not outs", s.not_outs], ["Fours", s.fours], ["Sixes", s.sixes], ["Ducks", s.ducks],
              ...(fmt === "test" ? [["Double 100s", s.double_hundreds], ["Triple 100s", s.triple_hundreds]] : []), ["Catches", s.catches], ["Wickets", s.wickets], ["Best bowling", s.best_bowling], ["Span", s.span]].map(([l, v, d]) => <Stat key={l} label={l} value={v} decimals={d || 0} testid={`fmt-stat-${l.toLowerCase().replace(/\W+/g, "-")}`} />)}
          </div>)}
        </Loadable>
        <div className="mt-4 flex flex-wrap items-center gap-4"><SourceLink href={s?.source} label="ESPNcricinfo profile" /><span className="text-xs text-dim">“Not verified” = figure not confirmed from a primary source at the last update.</span></div>
      </Section>
      {c && (
        <Section eyebrow="Leadership" title="As captain">
          <div className="grid gap-3 sm:grid-cols-5">
            {[["Matches", c.matches], ["Won", c.won], ["Lost", c.lost], [fmt === "test" ? "Drawn" : "Tied / NR", fmt === "test" ? c.drawn : c.tied_nr], ["Win %", +(c.won * 100 / c.matches).toFixed(2), 2]].map(([l, v, d]) => <Stat key={l} label={l} value={v} decimals={d || 0} accent="text-gold" />)}
          </div>
          <p className="mt-4 text-sm text-dim">{c.note} <Link to="/captaincy" className="text-gold">Full captaincy record →</Link></p>
        </Section>
      )}
      <Section eyebrow="Centuries" title={`${tons.total} ${s?.format || ""} hundreds`} action={<Link to="/centuries" className="btn-gold">Open the 100 Club</Link>}>
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="glass rounded-lg p-5 lg:col-span-2"><p className="eyebrow mb-4">By year</p>
            <div className="h-64"><ResponsiveContainer><BarChart data={byYear}><CartesianGrid stroke="rgb(var(--line)/0.05)" vertical={false} /><XAxis dataKey="name" {...AXIS} /><YAxis allowDecimals={false} {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Bar dataKey="value" name="Centuries" fill="#D4AF37" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
          <div className="glass rounded-lg p-5"><p className="eyebrow mb-4">Home · Away · Neutral</p>
            <div className="h-64"><ResponsiveContainer><PieChart><Pie data={ha} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>{ha.map((_, i) => <Cell key={i} fill={PALETTE[i]} />)}</Pie><Tooltip content={<ChartTip />} /></PieChart></ResponsiveContainer></div>
            <div className="flex justify-center gap-4 font-mono text-xs">{ha.map((h, i) => <span key={h.name} style={{ color: PALETTE[i] }}>{h.name} {h.value}</span>)}</div></div>
        </div>
        <div className="glass mt-5 rounded-lg p-5"><p className="eyebrow mb-4">Country-wise (by opponent)</p>
          <div className="h-60"><ResponsiveContainer><BarChart data={byOpp} layout="vertical" margin={{ left: 30 }}><XAxis type="number" allowDecimals={false} {...AXIS} /><YAxis type="category" dataKey="name" width={100} {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Bar dataKey="value" name="Centuries" fill="#D11920" radius={[0, 3, 3, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[...tons.items].reverse().slice(0, 6).map((t) => (
            <div key={t.id} className="glass rounded-lg p-4"><div className="flex justify-between"><span className="font-display text-3xl text-gold">{t.score}</span><ResultBadge r={t.result} /></div><p className="mt-1 text-sm">vs {t.opponent}</p><p className="text-xs text-dim">{t.venue} · {fmtDate(t.date)}</p></div>
          ))}
        </div>
      </Section>
      <Section eyebrow="Highlights" title="Defining chapters">
        <div className="grid gap-4 md:grid-cols-2">{info.extras.map(([h, d], i) => <Reveal key={h} delay={i * 0.05}><div className="glass card-hover h-full rounded-lg p-6"><p className="font-display text-xl uppercase text-gold">{h}</p><p className="mt-2 text-sm text-ink/80">{d}</p></div></Reveal>)}</div>
      </Section>
      <Section eyebrow="Deep splits" title="Year · venue · opposition · series">
        <p className="mb-6 max-w-2xl text-sm text-dim">Full innings-by-innings splits are maintained by ESPNcricinfo Statsguru. Rather than copy unverified numbers, these open the official live tables for this format.</p>
        <div className="flex flex-wrap gap-3">
          {[["Year-wise", "year"], ["Opposition-wise", "opposition"], ["Venue-wise", "ground"], ["Series-wise", "series"], ["Home vs away", "host"], ["Innings list", "innings"]].map(([l, v]) => (
            <a key={v} href={SG(fmt, v)} target="_blank" rel="noreferrer" className="btn-gold" data-testid={`statsguru-${v}`}>{l} <ExternalLink size={12} /></a>
          ))}
        </div>
      </Section>
    </div>
  );
}

export function CareerOverview() {
  const f = useContent("formats");
  const data = f.items.filter((x) => x.average).map((x) => ({ name: x.format, Average: x.average, "Strike rate": x.strike_rate, Hundreds: x.hundreds }));
  return (
    <div data-testid="career-page">
      <PageHero eyebrow="All formats" title="Career overview" subtitle="Test, ODI, T20I, IPL and first-class — one dashboard." image={IMG.crowd} tone="india" />
      <Section>
        <Loadable q={f}>
          <div className="glass overflow-x-auto rounded-lg">
            <table className="w-full min-w-[820px] text-sm" data-testid="career-table">
              <thead><tr>{["Format", "Status", "Mat", "Runs", "HS", "Avg", "SR", "100", "50", "Ct", "Span"].map((h) => <th key={h} className="px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.2em] text-dim">{h}</th>)}</tr></thead>
              <tbody>{f.items.map((x) => (
                <tr key={x.id} className="border-t border-line/5 hover:bg-gold/5">
                  <td className="px-4 py-3"><Link to={x.id === "fc" ? "/domestic" : `/${x.id}`} className="font-display text-lg uppercase hover:text-gold">{x.format}</Link></td>
                  <td className="px-4 py-3 text-xs text-dim">{x.status}</td>
                  {["matches", "runs", "highest", "average", "strike_rate", "hundreds", "fifties", "catches", "span"].map((k) => <td key={k} className="px-4 py-3 font-mono">{x[k] ?? <span className="text-[10px] uppercase text-dim/70">n/v</span>}</td>)}
                </tr>))}</tbody>
            </table>
          </div>
          {f.items.find((x) => x.note) && <p className="mt-3 text-xs text-dim">IPL: {f.items.find((x) => x.id === "ipl")?.note}</p>}
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <div className="glass rounded-lg p-5"><p className="eyebrow mb-4">Average & strike rate by format</p>
              <div className="h-72"><ResponsiveContainer><BarChart data={data}><CartesianGrid stroke="rgb(var(--line)/0.05)" vertical={false} /><XAxis dataKey="name" {...AXIS} /><YAxis {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Bar dataKey="Average" fill="#D4AF37" radius={[3, 3, 0, 0]} /><Bar dataKey="Strike rate" fill="#3b82f6" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
            <div className="glass rounded-lg p-5"><p className="eyebrow mb-4">Hundreds by format</p>
              <div className="h-72"><ResponsiveContainer><RadarChart data={f.items.map((x) => ({ name: x.format, v: x.hundreds }))}><PolarGrid stroke="rgb(var(--line)/0.1)" /><PolarAngleAxis dataKey="name" tick={{ fill: "rgb(var(--dim))", fontSize: 11 }} /><Radar dataKey="v" name="Hundreds" stroke="#D11920" fill="#D11920" fillOpacity={0.35} /><Tooltip content={<ChartTip />} /></RadarChart></ResponsiveContainer></div></div>
          </div>
        </Loadable>
      </Section>
    </div>
  );
}
