import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceDot, ReferenceLine } from "recharts";
import { ExternalLink, Play } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Particles from "@/components/common/Particles";
import { Section, Reveal, Counter, ChartTip, AXIS, SkeletonGrid, ErrorState, BookmarkBtn, SourceLink } from "@/components/common/kit";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { useDoc, IMG } from "@/lib/api";

function worm(cps) {
  const out = [];
  for (let o = 0; o <= 20; o++) {
    const exact = cps.find((c) => Math.floor(c.over) === o && c.over === o);
    if (exact) { out.push({ over: o, score: exact.score, exact: true }); continue; }
    const a = [...cps].reverse().find((c) => c.over < o), b = cps.find((c) => c.over > o);
    out.push({ over: o, score: Math.round(a.score + ((b.score - a.score) * (o - a.over)) / (b.over - a.over)), exact: false });
  }
  return out.map((p) => ({ ...p, rrr: p.over < 20 ? +((160 - p.score) / (20 - p.over)).toFixed(2) : 0, target: 160 }));
}

function Scorecard({ side }) {
  return (
    <div className="glass overflow-x-auto rounded-lg">
      <table className="w-full min-w-[520px] text-sm">
        <thead><tr>{["Batter", "R", "B", "Dismissal"].map((h) => <th key={h} className="px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.2em] text-dim">{h}</th>)}</tr></thead>
        <tbody>{side.batting.map((b) => (
          <tr key={b[0]} className={`border-t border-line/5 ${b[0] === "Virat Kohli" ? "bg-gold/10" : ""}`}>
            <td className={`px-4 py-2.5 ${b[0] === "Virat Kohli" ? "font-display text-lg uppercase text-gold" : ""}`}>{b[0]}</td><td className="px-4 py-2.5 font-mono">{b[1]}</td><td className="px-4 py-2.5 font-mono text-dim">{b[2]}</td><td className="px-4 py-2.5 text-xs text-dim">{b[3]}</td>
          </tr>))}</tbody>
      </table>
      <p className="border-t border-line/10 px-4 py-3 font-display text-xl">Total {side.total}</p>
    </div>
  );
}

export default function Pakistan2022() {
  const q = useDoc("stories", "mcg-2022");
  const [over, setOver] = useState(19);
  const [ball, setBall] = useState(0);
  const m = q.data;
  const data = useMemo(() => (m ? worm(m.checkpoints) : []), [m]);
  if (q.isLoading) return <div className="pt-32"><Section><SkeletonGrid n={3} h="h-64" /></Section></div>;
  if (q.error || !m) return <div className="pt-32"><Section><ErrorState onRetry={q.refetch} /></Section></div>;
  const fo = m.final_overs.find((f) => f.over === over);

  return (
    <div className="force-dark bg-[#03060f]" data-testid="pakistan-2022-page">
      <section className="relative flex h-[100svh] min-h-[640px] items-end overflow-hidden">
        <motion.img initial={{ scale: 1.2, opacity: 0 }} animate={{ scale: 1, opacity: 0.7 }} transition={{ duration: 3 }} src={IMG.mcg} alt="Virat Kohli batting for India (2015 World Cup, Perth)" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#03060f] via-[#03060f]/50 to-[#03060f]/30" />
        <Particles count={80} />
        <div className="relative mx-auto w-full max-w-[1500px] px-5 pb-20 lg:px-10">
          <Breadcrumbs />
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="eyebrow mt-8">23 October 2022 | India vs Pakistan | Melbourne</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1 }} className="display mt-4 max-w-5xl text-6xl text-white sm:text-7xl lg:text-8xl" data-testid="page-title">The night that defied <span className="gold-text">impossible</span></motion.h1>
          <div className="mt-10 flex flex-wrap items-end gap-10" data-testid="kohli-innings">
            <div><p className="font-display text-8xl text-gold lg:text-9xl"><Counter value={82} />*</p><p className="font-mono text-xs uppercase tracking-[0.3em] text-white/60">off {m.kohli.balls} balls</p></div>
            {[["Strike rate", m.kohli.strike_rate], ["Fours", m.kohli.fours], ["Sixes", m.kohli.sixes], ["Crowd", m.attendance]].map(([k, v]) => <div key={k}><p className="font-display text-4xl text-white">{v}</p><p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">{k}</p></div>)}
            <BookmarkBtn item={{ item_id: "mcg-2022", title: "82* vs Pakistan, MCG 2022", route: "/pakistan-2022", kind: "iconic" }} />
          </div>
        </div>
      </section>

      <Section eyebrow="Match background" title="ICC Men's T20 World Cup 2022 — Super 12">
        <div className="grid gap-6 md:grid-cols-3">
          {[["Venue", m.venue], ["Result", m.result], ["Player of the Match", m.potm], ["Pakistan", m.pakistan.total], ["India", m.india.total], ["Target", "160 in 20 overs"]].map(([k, v]) => (
            <div key={k} className="border-l border-gold/40 pl-5"><p className="font-mono text-[10px] uppercase tracking-[0.25em] text-dim">{k}</p><p className="mt-1 font-display text-2xl uppercase">{v}</p></div>
          ))}
        </div>
      </Section>

      <Section eyebrow="The story of the chase" title="Nine chapters, one night">
        <div className="relative space-y-6 border-l border-gold/20 pl-8" data-testid="story-cards">
          {m.stories.map((s, i) => (
            <Reveal key={s.id}>
              <article className={`relative rounded-lg p-6 lg:p-8 ${s.id === "the-six" ? "border border-gold/50 bg-gradient-to-r from-gold/15 to-transparent" : "glass"}`} data-testid={`story-${s.id}`}>
                <span className="absolute -left-[42px] top-8 grid h-5 w-5 place-items-center rounded-full border border-gold bg-[#03060f] font-mono text-[9px] text-gold">{i + 1}</span>
                <h3 className="display text-2xl lg:text-3xl">{s.title}</h3><p className="mt-3 max-w-3xl font-serif text-xl text-ink/80">{s.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <section className="relative overflow-hidden py-28" data-testid="six-that-stopped-time">
        <img src={IMG.mcg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#03060f] via-transparent to-[#03060f]" />
        <motion.div initial={{ x: "-10%", y: 120, opacity: 0 }} whileInView={{ x: "60%", y: -80, opacity: [0, 1, 1, 0] }} viewport={{ once: false }} transition={{ duration: 2.4, ease: "easeOut" }} className="absolute left-0 top-1/2 h-4 w-4 rounded-full bg-white shadow-[0_0_40px_10px_rgba(212,175,55,0.7)]" />
        <div className="relative mx-auto max-w-[1500px] px-5 lg:px-10">
          <p className="eyebrow">Over 18.5 · Haris Rauf · 28 needed off 8</p>
          <h2 className="display mt-4 max-w-4xl text-6xl text-white lg:text-8xl">The six that <span className="gold-text">stopped time</span></h2>
          <p className="mt-6 max-w-2xl font-serif text-2xl italic text-white/80">A back-of-a-length ball at 140-plus. On the back foot, no room, he punched it straight — over Rauf's head and into the sightscreen. The very next ball sailed over fine leg. Equation: 16 off 6.</p>
        </div>
      </section>

      <Section eyebrow="Match progression" title="India's chase — the worm">
        <div className="glass rounded-lg p-5">
          <div className="h-80" data-testid="match-progression-chart"><ResponsiveContainer><ComposedChart data={data}><CartesianGrid stroke="rgb(var(--line)/0.05)" vertical={false} /><XAxis dataKey="over" {...AXIS} label={{ value: "Overs", position: "insideBottom", offset: -2, fill: "#a1a1aa", fontSize: 10 }} /><YAxis yAxisId="l" {...AXIS} /><YAxis yAxisId="r" orientation="right" {...AXIS} /><Tooltip content={<ChartTip />} />
            <ReferenceLine yAxisId="l" y={160} stroke="#D11920" strokeDasharray="4 4" label={{ value: "Target 160", fill: "#D11920", fontSize: 10, position: "insideTopLeft" }} />
            <Area yAxisId="l" dataKey="score" name="India score" stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.15} strokeWidth={2} />
            <Line yAxisId="r" dataKey="rrr" name="Required run rate" stroke="#3b82f6" dot={false} strokeWidth={2} />
            {m.checkpoints.map((c) => <ReferenceDot key={c.over} yAxisId="l" x={Math.round(c.over)} y={c.score} r={4} fill="#fff" stroke="#D4AF37" />)}
          </ComposedChart></ResponsiveContainer></div>
          <p className="mt-3 text-xs text-dim">White dots = verified checkpoints. {m.checkpoint_note}</p>
        </div>
      </Section>

      <Section eyebrow="Key overs" title="The final four overs">
        <div className="mb-6 flex flex-wrap gap-2">{m.final_overs.map((f) => <button key={f.over} data-active={over === f.over} onClick={() => { setOver(f.over); setBall(0); }} className="chip" data-testid={`over-btn-${f.over}`}>Over {f.over}</button>)}</div>
        {fo && <div className="glass rounded-lg p-6" data-testid="over-detail"><p className="font-display text-5xl text-gold">{fo.runs} runs</p><p className="mt-2 text-lg">{fo.bowler}</p><p className="mt-1 text-sm text-dim">{fo.note}</p></div>}
        {over === 20 && (
          <div className="mt-6" data-testid="last-over-steps">
            <p className="eyebrow mb-3">Step through the last over</p>
            <div className="flex flex-wrap gap-2">{m.last_over.map((b, i) => <button key={i} onClick={() => setBall(i)} data-active={ball === i} className="chip" data-testid={`ball-${i}`}>{i + 1}</button>)}</div>
            <motion.p key={ball} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 font-display text-3xl uppercase">{m.last_over[ball]}</motion.p>
          </div>
        )}
      </Section>

      <Section eyebrow="Partnerships & wickets" title="How it was built">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4" data-testid="partnership-breakdown">
            {m.partnerships.map(([n, r, b, d]) => (
              <div key={n} className="glass rounded-lg p-5"><div className="flex justify-between"><p className="font-display text-xl uppercase">{n}</p><p className="font-display text-3xl text-gold">{r}</p></div>
                <div className="mt-3 h-2 overflow-hidden rounded bg-line/10"><motion.div initial={{ width: 0 }} whileInView={{ width: `${(r / 160) * 100}%` }} transition={{ duration: 1.2 }} className="h-full bg-gold" /></div>
                <p className="mt-2 text-xs text-dim">{b} balls · {d}</p></div>
            ))}
          </div>
          <div className="glass rounded-lg p-5"><p className="eyebrow mb-4">India — fall of wickets</p>
            <ol className="space-y-2">{m.fow.map(([s, n]) => <li key={s} className="flex justify-between border-b border-line/5 pb-2 text-sm"><span className="font-mono text-gold">{s}</span><span>{n}</span></li>)}</ol></div>
        </div>
      </Section>

      <Section eyebrow="Interactive scorecard" title="The full card">
        <Tabs defaultValue="india">
          <TabsList className="mb-4"><TabsTrigger value="india" data-testid="tab-india">India innings</TabsTrigger><TabsTrigger value="pakistan" data-testid="tab-pakistan">Pakistan innings</TabsTrigger><TabsTrigger value="bowling" data-testid="tab-bowling">India bowling</TabsTrigger></TabsList>
          <TabsContent value="india"><Scorecard side={m.india} /></TabsContent>
          <TabsContent value="pakistan"><Scorecard side={m.pakistan} /></TabsContent>
          <TabsContent value="bowling"><div className="grid gap-3 sm:grid-cols-3">{m.pakistan.bowling.map(([n, f]) => <div key={n} className="glass rounded-lg p-4"><p>{n}</p><p className="font-mono text-gold">{f}</p></div>)}</div></TabsContent>
        </Tabs>
        <div className="mt-6 flex flex-wrap gap-3">
          <SourceLink href={m.source} label="Official ESPNcricinfo scorecard" />
          <a href={m.video} target="_blank" rel="noreferrer" className="btn-gold" data-testid="official-video-link"><Play size={14} /> Watch on the official ICC channel <ExternalLink size={12} /></a>
        </div>
      </Section>
    </div>
  );
}
