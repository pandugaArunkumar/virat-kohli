import { useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { Award, Medal, Shield } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import { PageHero, Section, Reveal, Stat, Loadable, ChartTip, AXIS, StatusBadge } from "@/components/common/kit";
import { useContent, IMG } from "@/lib/api";

export function Records() {
  const q = useContent("records");
  const [cat, setCat] = useState("All");
  const cats = ["All", ...new Set(q.items.map((r) => r.category))];
  const rows = cat === "All" ? q.items : q.items.filter((r) => r.category === cat);
  return (
    <div data-testid="records-page">
      <PageHero eyebrow="The encyclopedia" title="Records & milestones" subtitle="Every record carries its status. Nothing is called current unless it is verified as current." image={IMG.trophy} />
      <Section>
        <div className="mb-6 flex flex-wrap gap-2" data-testid="record-categories">{cats.map((c) => <button key={c} data-active={cat === c} onClick={() => setCat(c)} className="chip" data-testid={`record-cat-${c.toLowerCase().replace(/\s/g, "-")}`}>{c}</button>)}</div>
        <div className="mb-6 flex flex-wrap gap-3 text-xs text-dim">{["Current", "Historic", "Broken", "Shared", "Unverified"].map((s) => <span key={s} className="flex items-center gap-2"><StatusBadge status={s} />{q.items.filter((r) => r.status === s).length}</span>)}</div>
        <Loadable q={q}>
          <div className="grid gap-4 md:grid-cols-2">
            {rows.map((r, i) => (
              <Reveal key={r.id} delay={(i % 4) * 0.04}>
                <article className="glass card-hover h-full rounded-lg p-6" data-testid={`record-${r.id}`}>
                  <div className="flex items-start justify-between gap-3"><p className="font-mono text-[10px] uppercase tracking-[0.25em] text-dim">{r.format} · {r.competition} · {r.year}</p><StatusBadge status={r.status} /></div>
                  <h3 className="mt-3 font-display text-2xl uppercase">{r.record}</h3>
                  <p className="mt-2 font-display text-4xl gold-text">{r.value}</p>
                  <p className="mt-3 text-sm text-ink/75">{r.explanation}</p>
                  <a href="https://www.espncricinfo.com/records" target="_blank" rel="noreferrer" className="mt-3 inline-block font-mono text-[10px] uppercase tracking-wider text-dim hover:text-gold">Source: ESPNcricinfo records</a>
                </article>
              </Reveal>
            ))}
          </div>
        </Loadable>
      </Section>
    </div>
  );
}

const ICON = { icc: Award, national: Shield, tournament: Medal, ipl: Medal, media: Award };
export function Awards() {
  const q = useContent("awards", { sort: "year" });
  return (
    <div data-testid="awards-page">
      <PageHero eyebrow="Awards & honours" title="The trophy cabinet" subtitle="Ten ICC individual awards — the most by any player — plus India's highest sporting honours." image={IMG.padma} />
      <Section>
        <div className="mb-8 grid gap-3 sm:grid-cols-4">
          {[["ICC awards", "icc"], ["National honours", "national"], ["Tournament awards", "tournament"], ["IPL awards", "ipl"]].map(([l, c]) => <Stat key={c} label={l} value={q.items.filter((a) => a.category === c).length} accent="text-gold" />)}
        </div>
        <Loadable q={q}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="awards-gallery">
            {q.items.map((a, i) => { const I = ICON[a.category] || Award; return (
              <Reveal key={a.id} delay={(i % 8) * 0.04}>
                <div className="card-hover group relative h-full overflow-hidden rounded-lg border border-gold/15 bg-gradient-to-b from-gold/10 to-transparent p-6" data-testid={`award-${a.id}`}>
                  <span className="display absolute -right-2 -top-4 text-7xl text-line/5">{a.year}</span>
                  <I className="text-gold transition-transform group-hover:scale-110" />
                  <p className="mt-4 font-display text-lg uppercase leading-tight">{a.award}</p>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-gold">{a.year} · {a.organization}</p>
                  {a.achievement && <p className="mt-2 text-xs text-dim">{a.achievement}</p>}
                </div>
              </Reveal>); })}
          </div>
          <div className="mt-10"><DataTable testid="awards-table" rows={q.items} columns={[{ key: "year", label: "Year" }, { key: "award", label: "Award" }, { key: "organization", label: "Organization" }, { key: "achievement", label: "Related performance", className: "text-dim text-xs" }]} filters={[{ key: "organization", label: "Organization" }, { key: "category", label: "Category" }]} searchKeys={["award", "organization", "achievement", "year"]} /></div>
        </Loadable>
      </Section>
    </div>
  );
}

export function Captaincy() {
  const q = useContent("captaincy");
  const s = useContent("captaincy_series");
  const data = q.items.map((c) => ({ name: c.team.replace("India — ", ""), Won: c.won, Lost: c.lost, "Drawn/Tied/NR": c.drawn + c.tied_nr }));
  return (
    <div data-testid="captaincy-page">
      <PageHero eyebrow="Captaincy & leadership" title="The captain who changed India's Test mindset" subtitle="Fitness culture. Five bowlers. An expectation to win anywhere." image={IMG.captain} tone="india" />
      <Section>
        <Loadable q={q}>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {q.items.map((c) => (
              <div key={c.id} className="glass card-hover rounded-lg p-6" data-testid={`captaincy-${c.id}`}>
                <div className="flex items-center justify-between"><p className="font-display text-xl uppercase">{c.team}</p>{c.status === "unverified" && <StatusBadge status="Unverified" />}</div>
                <p className="font-mono text-[10px] text-dim">{c.span}</p>
                <p className="mt-4 font-display text-6xl gold-text">{((c.won / c.matches) * 100).toFixed(1)}%</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-dim">win rate</p>
                <div className="mt-4 grid grid-cols-4 gap-2 font-mono text-xs"><div><p className="text-dim">M</p>{c.matches}</div><div><p className="text-dim">W</p>{c.won}</div><div><p className="text-dim">L</p>{c.lost}</div><div><p className="text-dim">D/T/NR</p>{c.drawn + c.tied_nr}</div></div>
                <p className="mt-4 text-xs text-dim">{c.note}</p>
              </div>
            ))}
          </div>
          <div className="glass mt-6 rounded-lg p-5"><p className="eyebrow mb-4">Win / loss</p>
            <div className="h-72" data-testid="captaincy-chart"><ResponsiveContainer><BarChart data={data}><CartesianGrid stroke="rgb(var(--line)/0.05)" vertical={false} /><XAxis dataKey="name" {...AXIS} /><YAxis {...AXIS} /><Tooltip content={<ChartTip />} cursor={{ fill: "rgb(var(--gold)/0.06)" }} /><Legend wrapperStyle={{ fontSize: 11 }} /><Bar dataKey="Won" stackId="a" fill="#D4AF37" /><Bar dataKey="Lost" stackId="a" fill="#D11920" /><Bar dataKey="Drawn/Tied/NR" stackId="a" fill="#a1a1aa" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        </Loadable>
      </Section>
      <Section eyebrow="Test mindset" title="Series that defined an era">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{s.items.map((x, i) => <Reveal key={x.id} delay={i * 0.05}><div className="h-full border-l-2 border-gold pl-5"><p className="font-mono text-xs text-gold">{x.year}</p><p className="mt-1 font-display text-xl uppercase">{x.title}</p><p className="mt-2 text-sm text-dim">{x.detail}</p></div></Reveal>)}</div>
        <div className="mt-10 grid gap-4 md:grid-cols-4">
          {[["Fitness culture", "Yo-Yo benchmarks and a squad-wide conditioning standard."], ["Overseas intent", "Five-bowler attacks built around Bumrah, Shami, Ishant & Umesh."], ["Aggression", "Played to win from day one — draws were never the target."], ["No.1 ranking", "India held the top Test ranking from Oct 2016 to Mar 2020."]].map(([h, d]) => <div key={h} className="glass rounded-lg p-5"><p className="font-display text-lg uppercase text-gold">{h}</p><p className="mt-2 text-sm text-dim">{d}</p></div>)}
        </div>
        <p className="mt-6 text-xs text-dim">Balanced note: India did not win an ICC trophy under his captaincy (finals in CT 2017 and WTC 2021; semi-final in WC 2019).</p>
      </Section>
    </div>
  );
}
