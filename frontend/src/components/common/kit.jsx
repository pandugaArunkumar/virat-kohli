import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck, AlertTriangle, Inbox, ExternalLink } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { useAuth } from "@/context/AuthContext";
import { photoFor } from "@/lib/api";

export function PhotoCredit({ src, className = "" }) {
  const p = src && photoFor(src);
  if (!p) return null;
  return (
    <a href={p.page} target="_blank" rel="noreferrer" data-testid="photo-credit" className={`absolute bottom-3 right-4 z-10 max-w-[60%] truncate font-mono text-[9px] uppercase tracking-wider text-white/50 hover:text-gold ${className}`}>
      Photo: {p.caption} — {p.credit}
    </a>
  );
}

export const Reveal = ({ children, delay = 0, className = "" }) => (
  <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }} className={className}>
    {children}
  </motion.div>
);

export function PageHero({ eyebrow, title, subtitle, image, tone = "dark", children, crumb }) {
  const overlay = tone === "rcb" ? "from-[#1a0203] via-[#1a0203]/70" : tone === "india" ? "from-[#050505] via-[#001033]/60" : "from-[#050505] via-[#050505]/70";
  const framed = photoFor(image)?.fit === "framed";
  return (
    <section className="force-dark relative flex min-h-[62vh] items-end overflow-hidden bg-[#050505] pt-24" data-testid="page-hero">
      {image && <motion.img initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: "easeOut" }} src={image} alt={photoFor(image)?.caption || ""} style={{ objectPosition: photoFor(image)?.position }} className={`absolute inset-0 h-full w-full object-cover ${framed ? "scale-110 opacity-35 blur-2xl" : "opacity-60"}`} />}
      {framed && (
        <motion.img initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }} src={image} alt={photoFor(image)?.caption || ""} data-testid="hero-framed-photo"
          className="absolute right-[6%] top-24 z-[1] hidden h-[calc(100%-8rem)] max-w-[34%] rounded-2xl border border-gold/40 object-cover shadow-[0_30px_80px_-20px_rgba(209,25,32,0.6)] lg:block" />
      )}
      <PhotoCredit src={image} />
      <div className={`absolute inset-0 bg-gradient-to-t ${overlay} to-transparent`} />
      {tone === "india" && <div className="india-glow absolute inset-0" />}
      <div className="relative mx-auto w-full max-w-[1500px] px-5 pb-14 lg:px-10">
        <Breadcrumbs extra={crumb} />
        {eyebrow && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="eyebrow mt-8">{eyebrow}</motion.p>}
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="display mt-4 max-w-5xl text-[clamp(2.25rem,11vw,3.75rem)] text-white sm:text-6xl lg:text-7xl" data-testid="page-title">{title}</motion.h1>
        {subtitle && <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-5 max-w-2xl font-serif text-xl italic text-white/80 md:text-2xl">{subtitle}</motion.p>}
        {children}
      </div>
    </section>
  );
}

export const Section = ({ eyebrow, title, children, className = "", id, action }) => (
  <section id={id} className={`mx-auto max-w-[1500px] px-4 py-12 sm:px-5 sm:py-16 lg:px-10 lg:py-24 ${className}`}>
    {(eyebrow || title) && (
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}{title && <h2 className="display mt-3 text-3xl sm:text-4xl lg:text-5xl">{title}</h2>}</div>
        {action}
      </Reveal>
    )}
    {children}
  </section>
);

export function Counter({ value, decimals = 0, className = "", animate = false }) {
  const [count, setCount] = useState(animate && typeof value === "number" ? 0 : value);

  useEffect(() => {
    if (!animate || typeof value !== "number") {
      setCount(value);
      return undefined;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(value);
      return undefined;
    }

    const duration = 1600;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setCount(value * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    setCount(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, value]);

  if (typeof value !== "number") return <span className={className}>{value ?? "—"}</span>;
  return <span className={className}>{(animate ? count : value).toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</span>;
}

export function Stat({ label, value, decimals = 0, accent = "text-ink", testid, hint, animate = false }) {
  const missing = value === null || value === undefined;
  return (
    <div className="glass card-hover rounded-lg p-5" data-testid={testid}>
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-dim">{label}</p>
      {missing ? <p className="mt-3 font-mono text-xs uppercase text-dim/70" title="We could not verify this figure">Not verified</p>
        : <p className={`mt-2 font-display text-4xl ${accent}`}><Counter value={value} decimals={decimals} animate={animate} /></p>}
      {hint && <p className="mt-1 text-xs text-dim">{hint}</p>}
    </div>
  );
}

export const NV = ({ v, suffix = "" }) => (v === null || v === undefined || v === "" ? <span className="font-mono text-[10px] uppercase text-dim/70">Not verified</span> : <>{v}{suffix}</>);

const STATUS = { Current: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", Historic: "bg-gold/10 text-gold border-gold/30", Broken: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30", Shared: "bg-sky-500/15 text-sky-400 border-sky-500/30", Unverified: "bg-orange-500/10 text-orange-400 border-orange-500/30" };
export const StatusBadge = ({ status }) => <span data-testid={`status-${status}`} className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${STATUS[status] || STATUS.Historic}`}>{status}</span>;
export const ResultBadge = ({ r }) => <span className={`font-mono text-[11px] uppercase ${String(r).startsWith("Won") ? "text-emerald-500" : String(r).startsWith("Lost") ? "text-rcb" : "text-dim"}`}>{r}</span>;

export const SkeletonGrid = ({ n = 6, h = "h-32" }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="skeleton-loader">{Array.from({ length: n }).map((_, i) => <div key={i} className={`shimmer rounded-lg ${h}`} />)}</div>
);
export const ErrorState = ({ onRetry }) => (
  <div className="glass flex flex-col items-center gap-3 rounded-lg p-10 text-center" data-testid="error-state">
    <AlertTriangle className="text-rcb" /><p>We couldn't load this part of the archive.</p>
    {onRetry && <button className="btn-gold" onClick={onRetry} data-testid="retry-btn">Try again</button>}
  </div>
);
export const EmptyState = ({ text = "Nothing matches these filters." }) => (
  <div className="glass flex flex-col items-center gap-3 rounded-lg p-10 text-center text-dim" data-testid="empty-state"><Inbox /><p>{text}</p></div>
);
export function Loadable({ q, children, skeleton }) {
  if (q.isLoading) return skeleton || <SkeletonGrid />;
  if (q.error) return <ErrorState onRetry={q.refetch} />;
  return children;
}

export function BookmarkBtn({ item }) {
  const { isBookmarked, toggleBookmark } = useAuth();
  const on = isBookmarked(item.item_id);
  return (
    <button data-testid={`bookmark-${item.item_id}`} aria-label={on ? "Remove bookmark" : "Bookmark"} onClick={(e) => { e.stopPropagation(); toggleBookmark(item); }}
      className={`grid h-8 w-8 place-items-center rounded-full border transition-colors ${on ? "border-gold bg-gold text-black" : "border-line/20 text-dim hover:text-gold"}`}>
      {on ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
    </button>
  );
}

export const SourceLink = ({ href, label = "Source" }) => href ? (
  <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-dim hover:text-gold" data-testid="source-link">{label} <ExternalLink size={10} /></a>
) : null;

export const ChartTip = ({ active, payload, label }) => active && payload?.length ? (
  <div className="glass rounded-md px-3 py-2 text-xs">
    <p className="font-mono uppercase tracking-wider text-gold">{label}</p>
    {payload.map((p) => <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value ?? "n/a"}</p>)}
  </div>
) : null;

export const AXIS = { stroke: "rgb(var(--dim))", fontSize: 11, fontFamily: "JetBrains Mono", tickLine: false, axisLine: false };
export const PALETTE = ["#D4AF37", "#D11920", "#3b82f6", "#FF9933", "#a1a1aa", "#10b981", "#8b5cf6", "#f43f5e"];
