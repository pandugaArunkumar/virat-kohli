import { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Play, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { PageHero, Section, Reveal, Loadable } from "@/components/common/kit";
import { useContent, IMG } from "@/lib/api";

const LEGACY_VIDEO_CLIPS = {
  "82* vs Pakistan, MCG 2022 — official highlights": {
    id: "WBC_imavsmQ",
    title: "Virat Kohli magic at the MCG",
    channel: "ICC",
    category: "Pakistan matches",
  },
  "T20 World Cup 2024 final highlights": {
    id: "3yiWqnKl7lQ",
    title: "The Epic Montage | T20 World Cup 2024 Final",
    channel: "ICC",
    category: "World Cup",
  },
  "50th ODI hundred — World Cup 2023 semi-final": {
    id: "o_IZG7-ZEiE",
    title: "Virat Kohli wins ICC Male Cricketer of the Decade",
    channel: "ICC",
    category: "Records",
  },
  "Champions Trophy 2025: 100* vs Pakistan": {
    id: "cXxfvdVFt58",
    title: "Behind the scenes of India's win over Pakistan | ICC T20 World Cup 2022",
    channel: "ICC",
    category: "Pakistan matches",
  },
  "BCCI.tv — Virat Kohli videos": {
    id: "xwxEuELT9ag",
    title: "Bold Diaries: What's in Virat Kohli's kitbag?",
    channel: "Royal Challengers Bengaluru",
    category: "Interviews",
  },
  "IPL 2016: the 973-run season": {
    id: "tDd5xxJQsEo",
    title: "Virat Kohli batting on a Green wicket | Bold Diaries",
    channel: "Royal Challengers Bengaluru",
    category: "Iconic innings",
  },
  "RCB — 2025 title celebrations": {
    id: "pRVYKdpfDl8",
    title: "Mr. Nags Gatecrashes RCB's IPL 2025 Trophy Celebrations",
    channel: "Royal Challengers Bengaluru",
    category: "Celebrations",
  },
  "RCB Bold Diaries — Virat Kohli": {
    id: "yXlsY2K-uTw",
    title: "Virat Kohli RCB net session: Bold Diaries",
    channel: "Royal Challengers Bengaluru",
    category: "RCB",
  },
  "Kohli's 2018 England tour": {
    id: "WZPY3xVedQc",
    title: "Kohli reflects on the IPL 2025 win",
    channel: "Royal Challengers Bengaluru",
    category: "RCB",
  },
  "ICC Awards — Cricketer of the Decade": {
    id: "he1KGC9dkeE",
    title: "Full Squad Unveil at RCB Unbox 2025",
    channel: "Royal Challengers Bengaluru",
    category: "RCB",
  },
};

function getYouTubeVideoId(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return parsed.pathname.split("/")[1] || null;
    if (host !== "youtube.com" && host !== "m.youtube.com") return null;
    const watchId = parsed.searchParams.get("v");
    if (watchId) return watchId;
    return parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] || null;
  } catch {
    return null;
  }
}

function resolveVideoClip(video) {
  const legacyClip = LEGACY_VIDEO_CLIPS[video.title_text];
  return {
    id: video.video_id || legacyClip?.id || getYouTubeVideoId(video.url),
    title: legacyClip?.title || video.title_text,
    channel: legacyClip?.channel || video.channel,
    category: legacyClip?.category || video.category,
  };
}

export function Fitness() {
  const f = useContent("fitness");
  const m = useContent("mindset");
  const [i, setI] = useState(0);
  const cur = f.items[i];
  return (
    <div data-testid="fitness-page">
      <PageHero eyebrow="Fitness, discipline & mindset" title="The fitness revolution" subtitle="Publicly documented changes only — no invented routines, no medical claims." image={IMG.training} />
      <Section eyebrow="Interactive timeline" title="The transformation">
        <Loadable q={f}>
          <div className="relative mb-8 h-1 rounded bg-line/10"><motion.div className="absolute h-1 rounded bg-gold" animate={{ width: `${((i + 1) / f.items.length) * 100}%` }} /></div>
          <div className="mb-8 flex flex-wrap gap-2">{f.items.map((x, k) => <button key={x.id} data-active={k === i} onClick={() => setI(k)} className="chip" data-testid={`fitness-step-${k}`}>{x.period}</button>)}</div>
          {cur && <motion.div key={cur.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-lg p-8 lg:p-12" data-testid="fitness-detail"><p className="font-display text-6xl text-gold">{cur.period}</p><p className="display mt-3 text-3xl">{cur.heading}</p><p className="mt-4 max-w-3xl font-serif text-2xl text-ink/80">{cur.detail}</p><p className="mt-6 text-xs text-dim">Source: public interviews and media reports.</p></motion.div>}
        </Loadable>
      </Section>
      <Section eyebrow="Mindset" title="What makes him different">
        <div className="grid gap-4 md:grid-cols-4">{m.items.map((x, k) => <Reveal key={x.id} delay={k * 0.06}><div className="glass card-hover h-full rounded-lg p-6"><p className="font-display text-xl uppercase text-gold">{x.heading}</p><p className="mt-2 text-sm text-dim">{x.detail}</p></div></Reveal>)}</div>
      </Section>
    </div>
  );
}

export function Jerseys() {
  const q = useContent("jerseys");
  return (
    <div data-testid="jerseys-page">
      <PageHero eyebrow="Jersey & equipment history" title="Number 18" subtitle="The kits he wore through the eras. Colour swatches are illustrative — no copyrighted kit photos are reproduced." image={IMG.fielding} />
      <Section>
        <Loadable q={q}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {q.items.map((j, k) => (
              <Reveal key={j.id} delay={(k % 3) * 0.06}>
                <div className="card-hover glass h-full overflow-hidden rounded-lg" data-testid={`jersey-${j.id}`}>
                  <div className="relative grid h-48 place-items-center" style={{ background: `linear-gradient(135deg, ${j.colors[0]}, ${j.colors[0]}cc 60%, ${j.colors[1]})` }}>
                    <span className="display text-8xl text-white/90 drop-shadow-lg">18</span>
                    <span className="absolute bottom-3 right-4 font-mono text-[10px] uppercase tracking-wider text-white/80">{j.years}</span>
                  </div>
                  <div className="p-6"><p className="eyebrow">{j.format}</p><p className="mt-2 font-display text-2xl uppercase">{j.name}</p><p className="mt-2 text-sm text-dim">{j.detail}</p></div>
                </div>
              </Reveal>
            ))}
          </div>
        </Loadable>
      </Section>
    </div>
  );
}

export function Gallery() {
  const q = useContent("gallery");
  const family = useContent("family");
  const [cat, setCat] = useState("All");
  const [term, setTerm] = useState("");
  const [idx, setIdx] = useState(null);
  const marriage = family.items.find((m) => m.id === "wife");
  const rows = q.items.filter((g) => (cat === "All" || g.category === cat) && g.caption.toLowerCase().includes(term.toLowerCase()));
  const cur = idx !== null ? rows[idx] : null;
  return (
    <div data-testid="gallery-page">
      <PageHero eyebrow="Gallery" title="Atmosphere of a legend" subtitle="Licensed cricket photography, plus direct links to the couple's public wedding posts." image={IMG.crowd} />
      <Section>
        <Loadable q={family}>
          {marriage?.links?.length > 0 && <div className="glass mb-8 grid gap-5 rounded-lg p-6 md:grid-cols-[1fr_auto]" data-testid="wedding-photo-links">
            <div><p className="eyebrow">Marriage · 11 December 2017</p><h2 className="display mt-2 text-3xl">The wedding photographs</h2><p className="mt-3 max-w-2xl text-sm text-dim">Open the couple's original public posts to see their wedding photos. Images stay with their publishers; no unlicensed copies are hosted here.</p></div>
            <div className="flex flex-col justify-center gap-3">{marriage.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-gold hover:underline">{link.label}<ExternalLink size={14} /></a>)}</div>
          </div>}
        </Loadable>
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {["All", ...new Set(q.items.map((g) => g.category))].map((c) => <button key={c} data-active={cat === c} onClick={() => setCat(c)} className="chip" data-testid={`gallery-cat-${c.replace(/\s/g, "-")}`}>{c}</button>)}
          <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search captions…" className="field ml-auto" data-testid="gallery-search" />
        </div>
        <Loadable q={q}>
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {rows.map((g, k) => (
              <button key={g.id} onClick={() => setIdx(k)} className="group relative mb-4 block w-full overflow-hidden rounded-lg border border-line/10" data-testid={`gallery-item-${g.id}`}>
                <img src={g.url} alt={g.caption} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 text-left"><p className="font-display uppercase text-white">{g.caption}</p><p className="font-mono text-[10px] text-white/60">{g.category} · {g.credit}</p></div>
              </button>
            ))}
          </div>
        </Loadable>
        <div className="glass mt-8 rounded-lg p-6 text-sm text-dim">More match photography lives in the official galleries: <a href="https://www.bcci.tv/photos" target="_blank" rel="noreferrer" className="text-gold">BCCI</a> · <a href="https://www.icc-cricket.com/photos" target="_blank" rel="noreferrer" className="text-gold">ICC</a> · <a href="https://www.iplt20.com/photos" target="_blank" rel="noreferrer" className="text-gold">IPL</a> · <a href="https://www.royalchallengers.com" target="_blank" rel="noreferrer" className="text-gold">RCB</a>.</div>
      </Section>
      <Dialog open={!!cur} onOpenChange={(o) => !o && setIdx(null)}>
        <DialogContent className="max-w-5xl border-line/10 bg-black p-2" data-testid="lightbox">
          {cur && <>
            <DialogTitle className="sr-only">{cur.caption}</DialogTitle>
            <motion.img key={cur.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={cur.url} alt={cur.caption} className="max-h-[78vh] w-full rounded object-contain" />
            <div className="flex items-center justify-between p-3">
              <button onClick={() => setIdx((idx - 1 + rows.length) % rows.length)} data-testid="lightbox-prev" aria-label="Previous" className="chip"><ChevronLeft size={14} /></button>
              <div className="text-center"><p className="font-display uppercase">{cur.caption}</p><p className="font-mono text-[10px] text-dim">Credit: {cur.credit} {cur.page && <a href={cur.page} target="_blank" rel="noreferrer" className="text-gold">· licence & source</a>}</p></div>
              <button onClick={() => setIdx((idx + 1) % rows.length)} data-testid="lightbox-next" aria-label="Next" className="chip"><ChevronRight size={14} /></button>
            </div>
          </>}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function Videos() {
  const q = useContent("videos");
  const family = useContent("family");
  const [cat, setCat] = useState("All");
  const [activeVideo, setActiveVideo] = useState(null);
  const items = q.items.map((video) => ({ ...video, clip: resolveVideoClip(video) }));
  const categories = [...new Set(items.map((video) => video.clip.category))];
  const rows = cat === "All" ? items : items.filter((video) => video.clip.category === cat);
  const marriage = family.items.find((m) => m.id === "wife");
  return (
    <div data-testid="videos-page">
      <PageHero eyebrow="Video & highlights" title="Watch it again — legally" subtitle="Official cricket videos play right here. No re-uploads, no private family content." image={IMG.mcg} />
      <Section>
        <p className="mb-4 text-sm text-dim">Choose a video to play it here. Videos stream from their official YouTube channels.</p>
        <div className="mb-6 flex flex-wrap gap-2">{["All", ...categories].map((c) => <button key={c} data-active={cat === c} onClick={() => { setCat(c); setActiveVideo(null); }} className="chip" data-testid={`video-cat-${c.replace(/\s/g, "-")}`}>{c}</button>)}</div>
        <Loadable q={q}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((v) => {
              const { clip } = v;
              const playing = activeVideo === v.id;
              return (
                <article key={v.id} className="card-hover overflow-hidden rounded-lg border border-line/10 bg-black/30" data-testid={`video-${v.id}`}>
                  {playing && clip.id ? (
                    <div className="relative aspect-video bg-black">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${clip.id}?autoplay=1&rel=0`}
                        title={clip.title}
                        className="absolute inset-0 h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                        data-testid="video-player"
                      />
                      <button type="button" className="absolute right-2 top-2 rounded bg-black/80 px-3 py-1 text-xs text-white" onClick={() => setActiveVideo(null)} data-testid="video-stop">
                        Stop
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="group relative block aspect-video w-full overflow-hidden bg-gradient-to-br from-black via-rcb/60 to-gold/30 text-left disabled:cursor-not-allowed"
                      onClick={() => clip.id && setActiveVideo(v.id)}
                      aria-label={clip.id ? `Play ${clip.title}` : `${clip.title} is unavailable for inline playback`}
                      disabled={!clip.id}
                      data-testid={`video-play-${v.id}`}
                    >
                      {clip.id && <img src={`https://i.ytimg.com/vi/${clip.id}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-65 transition-opacity group-hover:opacity-85" />}
                      <span className="absolute inset-0 grid place-items-center bg-black/20">
                        <span className="grid h-14 w-14 place-items-center rounded-full bg-gold text-black transition-transform group-hover:scale-110"><Play size={22} fill="currentColor" /></span>
                      </span>
                    </button>
                  )}
                  <div className="p-5">
                    <p className="eyebrow">{clip.channel} · {clip.category}</p>
                    <p className="mt-2 font-display text-lg uppercase">{clip.title}</p>
                    {!clip.id && <p className="mt-2 text-xs text-dim">This source does not have a direct video link for inline playback.</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </Loadable>
        <Loadable q={family}>
          {marriage?.links?.length > 0 && <div className="glass mt-8 rounded-lg p-6" data-testid="family-media-links">
            <p className="eyebrow">Off the field</p><h2 className="display mt-2 text-3xl">Family posts & reels</h2><p className="mt-3 text-sm text-dim">Explore public photos and reels from the couple's own accounts, including their wedding announcement.</p>
            <div className="mt-4 flex flex-wrap gap-4">{marriage.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-gold hover:underline">{link.label}<ExternalLink size={14} /></a>)}</div>
          </div>}
        </Loadable>
      </Section>
    </div>
  );
}
