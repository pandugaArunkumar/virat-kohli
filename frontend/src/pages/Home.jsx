import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Trophy, Crown, Flame, Star } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import Particles from "@/components/common/Particles";
import { Section, Reveal, Stat, Counter, SkeletonGrid, PhotoCredit } from "@/components/common/kit";
import ReelTeaser from "@/components/common/ReelTeaser";
import { useContent, IMG } from "@/lib/api";

const WORDS = ["THE KING.", "THE CHASE MASTER.", "THE LEGEND."];
const CTAS = [["Explore His Legacy", "/biography"], ["Career Statistics", "/career"], ["RCB Legacy", "/rcb"], ["Iconic Moments", "/iconic"]];

function Hero() {
  return (
    <section className="force-dark relative h-[100svh] min-h-[560px] overflow-hidden sm:min-h-[640px]" data-testid="home-hero">
      <motion.img initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 3, ease: "easeOut" }} src={`${process.env.PUBLIC_URL}/virat1.avif`} alt="Virat Kohli celebrating his century at Trent Bridge, 2018" style={{ objectPosition: "60% 25%", filter: "brightness(.62) contrast(1.08) saturate(.8)" }} className="absolute inset-0 h-full w-full object-cover" />
      <PhotoCredit src={IMG.hero} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-[#050505]/60" />
      <div className="animate-smoke absolute -inset-x-1/4 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.12),transparent_60%)] blur-2xl" />
      <Particles count={70} />
      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 0.09 }} transition={{ duration: 2 }} className="display pointer-events-none absolute -right-10 top-10 select-none text-[48vw] leading-none text-transparent [-webkit-text-stroke:2px_#D4AF37] lg:text-[34vw]">18</motion.span>
      <div className="relative mx-auto flex h-full max-w-[1500px] flex-col justify-end px-4 pb-16 sm:px-5 sm:pb-20 lg:px-10">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="eyebrow">VIRATVERSE · 18 is not just a number. It is a legacy.</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }} className="display mt-4 text-[17vw] text-white drop-shadow-2xl sm:text-[13vw] lg:text-[10rem]" data-testid="hero-title">
          Virat <span className="gold-text">Kohli</span>
        </motion.h1>
        <div className="mt-4 flex flex-wrap gap-x-4 font-display text-xl tracking-wide text-white/90 sm:text-3xl" data-testid="hero-tagline">
          {WORDS.map((w, i) => <motion.span key={w} initial={{ opacity: 0, y: 20, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: 0.9 + i * 0.45, duration: 0.7 }} className={i === 2 ? "gold-text" : ""}>{w}</motion.span>)}
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.3 }} className="mt-10 flex flex-wrap gap-3">
          {CTAS.map(([l, to], i) => <Link key={to} to={to} data-testid={`hero-cta-${to.slice(1)}`} className={`${i === 0 ? "btn-solid" : "btn-gold"} home-hero-cta`}>{l} <ArrowRight size={14} /></Link>)}
        </motion.div>
      </div>
    </section>
  );
}

function Overview() {
  const f = useContent("formats");
  const tons = useContent("centuries");
  const awards = useContent("awards");
  const by = Object.fromEntries(f.items.map((x) => [x.id, x]));
  if (f.isLoading) return <SkeletonGrid n={8} />;
  const intl = ["test", "odi", "t20i"].map((k) => by[k]).filter(Boolean);
  const runs = intl.reduce((a, x) => a + x.runs, 0);
  const fifties = intl.reduce((a, x) => a + x.fifties, 0);
  return (
    <div data-testid="career-overview">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat testid="ov-intl-runs" label="International runs" value={runs} accent="gold-text" animate />
        <Stat testid="ov-intl-tons" label="International centuries" value={tons.total || null} accent="gold-text" animate />
        <Stat testid="ov-intl-fifties" label="International fifties" value={fifties} animate />
        <Stat testid="ov-icc-trophies" label="Senior ICC titles" value={4} hint="WC 2011 · CT 2013 · T20 WC 2024 · CT 2025" animate />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {["test", "odi", "t20i", "ipl"].map((k, i) => by[k] && (
          <Reveal key={k} delay={i * 0.08}>
            <Link to={k === "ipl" ? "/ipl" : `/${k}`} data-testid={`ov-format-${k}`} className={`card-hover glass block rounded-lg p-6 ${k === "ipl" ? "bg-gradient-to-br from-rcb/20 to-transparent" : "bg-gradient-to-br from-india/20 to-transparent"}`}>
              <div className="flex items-center justify-between"><p className="display text-3xl">{by[k].format}</p><span className="font-mono text-[10px] uppercase tracking-wider text-dim">{by[k].status}</span></div>
              <p className="mt-6 font-display text-5xl"><Counter value={by[k].runs} animate /></p>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-dim">runs</p>
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-line/10 pt-4 font-mono text-xs">
                <div><p className="text-dim">Mat</p><p><Counter value={by[k].matches ?? "n/v"} animate /></p></div>
                <div><p className="text-dim">100s</p><p><Counter value={by[k].hundreds ?? "n/v"} animate /></p></div>
                <div><p className="text-dim">HS</p><p><Counter value={by[k].highest ?? "n/v"} animate /></p></div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[[Trophy, "IPL titles with RCB", 2, "2025 & 2026", "/rcb"], [Flame, "Orange Caps", 2, "2016 (973 runs) & 2024 (741)", "/ipl"], [Star, "Major awards in archive", awards.total || "…", "ICC, national & tournament honours", "/awards"]].map(([I, l, v, h, to]) => (
          <Link key={l} to={to} className="card-hover glass flex items-center gap-5 rounded-lg p-6" data-testid={`ov-${l.split(" ")[0].toLowerCase()}`}>
            <I className="text-gold" size={28} /><div><p className="font-display text-3xl">{typeof v === "number" ? <Counter value={v} animate /> : v}</p><p className="text-sm">{l}</p><p className="text-xs text-dim">{h}</p></div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Journey() {
  const t = useContent("timeline");
  const [sel, setSel] = useState(null);
  return (
    <>
      {t.isLoading ? <SkeletonGrid n={4} h="h-56" /> : (
        <div className="relative">
          <div className="absolute left-0 right-0 top-[38px] h-px bg-gradient-to-r from-gold/0 via-gold/50 to-gold/0" />
          <div className="flex snap-x gap-5 overflow-x-auto pb-6" data-testid="journey-timeline">
            {t.items.map((e, i) => (
              <motion.button key={e.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 6) * 0.06 }}
                onClick={() => setSel(e)} data-testid={`timeline-item-${e.id}`} className="group w-[270px] shrink-0 snap-start text-left">
                <span className="font-display text-2xl text-gold">{e.year}</span>
                <span className="relative mt-2 block h-3 w-3 rounded-full border-2 border-gold bg-base transition-transform group-hover:scale-150" />
                <div className="card-hover glass mt-4 h-[180px] rounded-lg p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-dim">{e.era}</p>
                  <p className="mt-2 font-display text-xl uppercase leading-tight">{e.title}</p>
                  <p className="mt-2 line-clamp-3 text-sm text-dim">{e.summary}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}
      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent className="max-w-2xl border-gold/30 bg-[#0b0b0b]" data-testid="timeline-modal">
          {sel && <>
            <p className="eyebrow">{sel.year} · {sel.era}</p>
            <DialogTitle className="display text-4xl">{sel.title}</DialogTitle>
            <DialogDescription className="text-base text-ink/80">{sel.summary}</DialogDescription>
            {sel.story && <p className="font-serif text-xl italic text-ink/80">{sel.story}</p>}
            <Link to={sel.route} onClick={() => setSel(null)} data-testid="timeline-modal-link" className="btn-gold mt-2 w-fit">Read the full chapter <ArrowRight size={14} /></Link>
          </>}
        </DialogContent>
      </Dialog>
    </>
  );
}

const FEATURES = [
  ["The night that defied impossible", "MCG · 23 Oct 2022 · 82* (53)", IMG.mcg, "/pakistan-2022"],
  ["Royal Challengers — the legacy of 18", "19 seasons · 2 titles · one franchise", IMG.rcb, "/rcb"],
  ["The 100 Club", "Every international century, every story", IMG.eden, "/centuries"],
];

export default function Home() {
  return (
    <div data-testid="home-page">
      <Hero />
      <Section eyebrow="Career overview" title="The numbers behind the crown"><Overview /></Section>
      <Section eyebrow="A cinematic timeline" title="The journey of number 18" action={<Link to="/biography" className="btn-gold">Full biography <ArrowRight size={14} /></Link>}><Journey /></Section>
      <Section eyebrow="Featured" title="Enter the archive">
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          {FEATURES.map(([t, s, img, to], i) => (
            <Reveal key={to} delay={i * 0.1} className={i === 0 ? "lg:row-span-2" : ""}>
              <Link to={to} data-testid={`feature-${to.slice(1)}`} className="group relative block h-full min-h-[280px] overflow-hidden rounded-lg border border-line/10">
                <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="absolute bottom-0 p-7"><p className="eyebrow">{s}</p><p className="display mt-2 text-3xl text-white lg:text-4xl">{t}</p></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>
      <ReelTeaser />
      <Section>
        <div className="glass relative overflow-hidden rounded-lg p-10 text-center lg:p-16">
          <Crown className="mx-auto text-gold" />
          <p className="mx-auto mt-6 max-w-3xl font-serif text-3xl italic leading-snug lg:text-4xl">“Self-belief and hard work will always earn you success.”</p>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-dim">Original inspirational line written for this archive — not a quote attributed to Virat Kohli</p>
          <Link to="/quiz" className="btn-solid mt-8" data-testid="home-quiz-cta">Take the Kohli Trivia Challenge</Link>
        </div>
      </Section>
    </div>
  );
}
