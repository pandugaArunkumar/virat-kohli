import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { ArrowRight, ExternalLink, Swords } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import Particles from "@/components/common/Particles";
import { PageHero, Section, Reveal, Stat, Loadable, ChartTip, AXIS, ResultBadge, BookmarkBtn, NV } from "@/components/common/kit";
import { useContent, IMG, fmtDate } from "@/lib/api";

const BG = [IMG.mcg, IMG.flag, IMG.eden, IMG.crowd, IMG.stumps, IMG.bat, IMG.hero, IMG.rcb];

export function Iconic() {
  const q = useContent("iconic", { sort: "date" });
  const [fmt, setFmt] = useState("All");
  const rows = fmt === "All" ? q.items : q.items.filter((x) => x.format === fmt);
  return (
    <div data-testid="iconic-page">
      <PageHero eyebrow="Iconic innings" title="Innings that became folklore" subtitle="Context, pressure, and why each one still matters." image={IMG.bat} />
      <Section>
        <div className="mb-8 flex flex-wrap gap-2">{["All", "Test", "ODI", "T20I", "IPL"].map((f) => <button key={f} data-active={fmt === f} onClick={() => setFmt(f)} className="chip" data-testid={`iconic-filter-${f}`}>{f}</button>)}</div>
        <Loadable q={q}>
          <div className="space-y-6">
            {rows.map((x, i) => (
              <Reveal key={x.id}>
                <article className="group relative overflow-hidden rounded-lg border border-line/10" data-testid={`iconic-${x.id}`}>
                  <img src={BG[i % BG.length]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-1000 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-r from-base via-base/90 to-base/40" />
                  <div className="relative grid gap-6 p-7 md:grid-cols-[220px_1fr_auto] lg:p-10">
                    <div><p className="display text-7xl gold-text">{x.runs}{x.not_out ? "*" : ""}</p><p className="font-mono text-xs text-dim">{x.balls ? `${x.balls} balls · SR ${((x.runs * 100) / x.balls).toFixed(1)}` : "Balls: not verified"}</p></div>
                    <div>
                      <p className="eyebrow">{x.format} · {x.competition}</p>
                      <h3 className="display mt-2 text-3xl">{x.name}</h3>
                      <p className="mt-1 text-sm text-dim">{x.venue} · {fmtDate(x.date)} · <ResultBadge r={x.result} /></p>
                      <p className="mt-4 max-w-3xl text-ink/85">{x.context}</p>
                      <p className="mt-3 font-serif text-xl italic text-gold/90">Why it was special: {x.why}</p>
                    </div>
                    <div className="flex items-start gap-2"><BookmarkBtn item={{ item_id: x.id, title: x.name, route: "/iconic", kind: "iconic" }} /><Link to={x.link} className="grid h-8 w-8 place-items-center rounded-full border border-line/20 hover:text-gold" aria-label="Open related page" data-testid={`iconic-open-${x.id}`}><ArrowRight size={14} /></Link></div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Loadable>
      </Section>
    </div>
  );
}

export function ChaseMaster() {
  const tons = useContent("centuries");
  const inn = useContent("innings");
  const lim = tons.items.filter((t) => t.format !== "Test");
  const chase = lim.filter((t) => t.chasing), setT = lim.filter((t) => !t.chasing);
  const data = ["ODI", "T20I"].map((f) => ({ name: f, "Centuries chasing": chase.filter((t) => t.format === f).length, "Centuries setting": setT.filter((t) => t.format === f).length, "Won chasing": chase.filter((t) => t.format === f && t.won).length }));
  const chaseInns = inn.items.filter((x) => x.chasing && x.format !== "Test");
  return (
    <div data-testid="chase-master-page">
      <PageHero eyebrow="Chase Master — the art of chasing" title="When the target is high, the king rises." subtitle="Computed live from the verified list of limited-overs centuries." image={IMG.chasemaster} tone="india"><Particles count={30} /></PageHero>
      <Section>
        <Loadable q={tons}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat testid="chase-tons" label="Limited-overs hundreds while chasing" value={chase.length} accent="gold-text" />
            <Stat testid="chase-won" label="Of those, in successful chases" value={chase.filter((t) => t.won).length} accent="text-gold" />
            <Stat testid="chase-winpct" label="Win % when he scores a chase hundred" value={chase.length ? +((chase.filter((t) => t.won).length * 100) / chase.length).toFixed(1) : null} decimals={1} />
            <Stat testid="set-tons" label="Hundreds while setting a target" value={setT.length} />
          </div>
          <div className="glass mt-6 rounded-lg p-5"><p className="eyebrow mb-4">Chasing vs setting</p>
            <div className="h-72" data-testid="chase-chart"><ResponsiveContainer><BarChart data={data}><CartesianGrid stroke="rgb(var(--line)/0.05)" vertical={false} /><XAxis dataKey="name" {...AXIS} /><YAxis allowDecimals={false} {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Legend wrapperStyle={{ fontSize: 11 }} /><Bar dataKey="Centuries chasing" fill="#D4AF37" radius={[3, 3, 0, 0]} /><Bar dataKey="Won chasing" fill="#10b981" radius={[3, 3, 0, 0]} /><Bar dataKey="Centuries setting" fill="#3b82f6" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
          <p className="mt-4 max-w-3xl text-sm text-dim">Overall runs and average in chases vs batting first aren't published in a verifiable form here — open the live split on <a className="text-gold" target="_blank" rel="noreferrer" href="https://stats.espncricinfo.com/ci/engine/player/253802.html?class=2;template=results;type=batting;view=innings;batting_fielding_first=2">Statsguru (ODI, batting second)</a>.</p>
        </Loadable>
      </Section>
      <Section eyebrow="Iconic chases" title="Run-chase innings (ODI, T20I & IPL)">
        <DataTable testid="chase-table" rows={chaseInns} loading={inn.isLoading} error={inn.error} defaultSort={{ key: "date", dir: -1 }}
          columns={[{ key: "date", label: "Date", render: (r) => <span className="font-mono text-xs">{fmtDate(r.date)}</span> }, { key: "format", label: "Format" }, { key: "runs", label: "Runs", render: (r) => <span className="font-display text-xl text-gold">{r.score}</span> }, { key: "balls", label: "Balls", render: (r) => <NV v={r.balls} /> }, { key: "opponent", label: "Opponent" }, { key: "venue", label: "Venue", className: "text-dim" }, { key: "result", label: "Result", render: (r) => <ResultBadge r={r.result} /> }]}
          filters={[{ key: "format", label: "Format" }, { key: "result", label: "Result" }, { key: "year", label: "Year" }]} searchKeys={["opponent", "venue", "competition"]} />
      </Section>
    </div>
  );
}

const TEAMS = ["Pakistan", "Australia", "England", "South Africa", "New Zealand", "Sri Lanka", "Bangladesh", "West Indies", "Afghanistan", "Zimbabwe"];
export function Rivalries() {
  const tons = useContent("centuries");
  const inn = useContent("innings");
  const [a, setA] = useState("Pakistan");
  const [b, setB] = useState("Australia");
  const stat = useMemo(() => Object.fromEntries(TEAMS.map((t) => {
    const ts = tons.items.filter((x) => x.opponent === t);
    const ins = inn.items.filter((x) => x.opponent === t).sort((x, y) => y.runs - x.runs);
    return [t, { t, tons: ts.length, test: ts.filter((x) => x.format === "Test").length, odi: ts.filter((x) => x.format === "ODI").length, t20i: ts.filter((x) => x.format === "T20I").length, best: ins[0], won: ts.filter((x) => x.won).length, top: ins.slice(0, 4) }];
  })), [tons.items, inn.items]);
  const Card = ({ s, testid }) => (
    <div className="glass rounded-lg p-6" data-testid={testid}>
      <p className="display text-3xl">{s.t}</p>
      <div className="mt-4 grid grid-cols-4 gap-2 font-mono text-xs">{[["100s", s.tons], ["Test", s.test], ["ODI", s.odi], ["T20I", s.t20i]].map(([k, v]) => <div key={k}><p className="text-dim">{k}</p><p className="font-display text-2xl text-gold">{v}</p></div>)}</div>
      <p className="mt-4 text-sm">Highest listed: <span className="text-gold">{s.best ? `${s.best.score} (${s.best.format}, ${s.best.year})` : "—"}</span></p>
      <p className="text-sm text-dim">Hundreds in winning causes: {s.won}/{s.tons}</p>
      <ul className="mt-3 space-y-1 text-xs text-dim">{s.top.map((x) => <li key={x.id}>{x.score} · {x.format} · {x.venue.split(",")[0]} · {x.year}</li>)}</ul>
      <a className="mt-4 inline-flex items-center gap-1 font-mono text-[10px] uppercase text-dim hover:text-gold" target="_blank" rel="noreferrer" href="https://stats.espncricinfo.com/ci/engine/player/253802.html?class=11;template=results;type=batting;view=opposition">Runs & average vs {s.t} (Statsguru) <ExternalLink size={10} /></a>
    </div>
  );
  const pak = stat.Pakistan;
  return (
    <div data-testid="rivalries-page">
      <PageHero eyebrow="Rivalries" title="Every opponent, one king" subtitle="Centuries and landmark innings against each side, computed from the verified archive." image={IMG.flag} tone="india" />
      {pak && (
        <section className="relative overflow-hidden py-20" data-testid="pakistan-rivalry">
          <img src={IMG.mcg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#00140a] via-base/80 to-[#001033]" />
          <div className="relative mx-auto max-w-[1500px] px-5 lg:px-10">
            <p className="eyebrow">The greatest rivalry</p><h2 className="display mt-3 text-5xl lg:text-7xl">India <Swords className="inline text-gold" size={48} /> Pakistan</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-4">
              {["183 · Mirpur 2012", "82* · MCG 2022", "122* · Colombo 2023", "100* · Dubai 2025"].map((t) => <div key={t} className="rounded-lg border border-gold/30 bg-black/40 p-5 backdrop-blur"><p className="font-display text-3xl gold-text">{t.split(" · ")[0]}</p><p className="font-mono text-xs text-white/60">{t.split(" · ")[1]}</p></div>)}
            </div>
            <p className="mt-6 text-white/80">{pak.tons} international hundreds vs Pakistan · <Link to="/pakistan-2022" className="text-gold">Relive the MCG night →</Link></p>
          </div>
        </section>
      )}
      <Section eyebrow="Compare" title="Rivalry face-off">
        <div className="mb-6 flex flex-wrap gap-3">
          {[[a, setA, "a"], [b, setB, "b"]].map(([v, set, k]) => <select key={k} aria-label={`Team ${k}`} data-testid={`rivalry-select-${k}`} value={v} onChange={(e) => set(e.target.value)} className="field">{TEAMS.map((t) => <option key={t}>{t}</option>)}</select>)}
        </div>
        <Loadable q={tons}>{stat[a] && <div className="grid gap-5 md:grid-cols-2"><Card s={stat[a]} testid="rivalry-card-a" /><Card s={stat[b]} testid="rivalry-card-b" /></div>}</Loadable>
      </Section>
      <Section eyebrow="All teams" title="Hundreds by opponent">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{TEAMS.map((t) => stat[t] && <button key={t} onClick={() => { setA(t); window.scrollTo({ top: 600, behavior: "smooth" }); }} className="glass card-hover rounded-lg p-5 text-left" data-testid={`team-${t.replace(/\s/g, "-")}`}><p className="font-display text-lg uppercase">{t}</p><p className="font-display text-4xl text-gold">{stat[t].tons}</p><p className="font-mono text-[10px] text-dim">centuries</p></button>)}</div>
      </Section>
    </div>
  );
}

export function Partnerships() {
  const q = useContent("partnerships");
  return (
    <div data-testid="partnerships-page">
      <PageHero eyebrow="Partnerships" title="Never alone at the crease" subtitle="From Gambhir in the 2011 final to Hardik at the MCG." image={IMG.yuvraj} />
      <Section>
        <Loadable q={q}>
          <div className="mb-8 grid gap-4 md:grid-cols-3">{[...q.items].sort((x, y) => y.runs - x.runs).slice(0, 3).map((p) => <div key={p.id} className="rounded-lg border border-gold/30 bg-gradient-to-br from-gold/10 to-transparent p-6"><p className="font-display text-6xl gold-text">{p.runs}</p><p className="font-display text-xl uppercase">with {p.partner}</p><p className="text-sm text-dim">{p.format} · vs {p.opponent} · {p.year}</p></div>)}</div>
          <DataTable testid="partnerships-table" rows={q.items} defaultSort={{ key: "runs", dir: -1 }}
            columns={[{ key: "runs", label: "Runs", render: (r) => <span className="font-display text-2xl text-gold">{r.runs}</span> }, { key: "partner", label: "Partner" }, { key: "format", label: "Format" }, { key: "match", label: "Match" }, { key: "opponent", label: "Opponent" }, { key: "venue", label: "Venue", className: "text-dim" }, { key: "year", label: "Year" }, { key: "context", label: "Context", sortable: false, className: "max-w-[240px] text-xs text-dim" }, { key: "result", label: "Result", render: (r) => <ResultBadge r={r.result} /> }]}
            filters={[{ key: "format", label: "Format" }, { key: "partner", label: "Partner" }]} searchKeys={["partner", "opponent", "venue", "match"]} />
        </Loadable>
      </Section>
    </div>
  );
}
