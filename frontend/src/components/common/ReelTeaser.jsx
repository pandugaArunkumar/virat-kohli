import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Maximize, ChevronRight, ExternalLink } from "lucide-react";
import { REELS } from "@/lib/reels";

let apiPromise;
const loadYT = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((res) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    });
  }
  return apiPromise;
};

const Ctrl = ({ onClick, label, testid, children }) => (
  <button onClick={onClick} aria-label={label} data-testid={testid} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur transition-colors hover:border-gold hover:text-gold">{children}</button>
);

export default function ReelTeaser() {
  const wrap = useRef(null), frame = useRef(null), mount = useRef(null), player = useRef(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);
  const reel = REELS[idx];

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || player.current) return;
      loadYT().then((YT) => {
        const host = document.createElement("div");
        mount.current.appendChild(host);
        player.current = new YT.Player(host, {
          videoId: REELS[0].id,
          playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, modestbranding: 1, loop: 1, playlist: REELS[0].id, origin: window.location.origin },
          events: {
            onReady: (ev) => { ev.target.mute(); ev.target.playVideo(); setTimeout(() => { if (ev.target.getPlayerState?.() !== 1) setBlocked(true); }, 3000); },
            onStateChange: (ev) => { setPlaying(ev.data === 1); if (ev.data === 1) setBlocked(false); if (ev.data === 0) { ev.target.seekTo(0); ev.target.playVideo(); } },
            onError: () => setFailed(true),
          },
        });
      });
    }, { threshold: 0.35 });
    io.observe(wrap.current);
    return () => { io.disconnect(); player.current?.destroy?.(); player.current = null; };
  }, []);

  const toggle = () => { const p = player.current; if (!p) return; playing ? p.pauseVideo() : p.playVideo(); };
  const toggleMute = () => { const p = player.current; if (!p) return; muted ? p.unMute() : p.mute(); setMuted(!muted); };
  const full = () => { const el = frame.current; (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el); };
  const choose = useCallback((i) => { setIdx(i); setFailed(false); player.current?.loadVideoById?.(REELS[i].id); }, []);

  return (
    <section ref={wrap} className="force-dark relative overflow-hidden bg-[#050505] py-16 sm:py-24 lg:py-32" data-testid="reel-teaser">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-base to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rcb/20 blur-[120px]" />
      <div className="relative mx-auto grid w-full min-w-0 max-w-[1500px] grid-cols-1 items-center gap-8 px-4 sm:gap-10 sm:px-5 lg:grid-cols-[1fr_auto_1fr] lg:gap-12 lg:px-10">
        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="min-w-0 text-center lg:text-left">
          <p className="eyebrow">Reels · official footage</p>
          <h2 className="display mt-4 text-4xl text-white sm:text-5xl lg:text-7xl">The king's <span className="gold-text">moments.</span></h2>
          <p className="mt-4 font-serif text-xl italic text-white/70 sm:text-2xl">The moments that made history.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 60, scale: 0.94 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} className="mx-auto min-w-0">
          <div ref={frame} className="relative aspect-[9/16] w-[min(76vw,300px)] overflow-hidden rounded-[28px] border border-gold/40 bg-black shadow-[0_0_80px_-10px_rgba(209,25,32,0.55)] sm:w-[min(78vw,360px)]" data-testid="reel-frame">
            <div ref={mount} className="absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full [&>div]:h-full" />
            {(blocked || failed) && (
              <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-black/60 via-[#2a0205]/70 to-black/80 p-6 text-center" data-testid="reel-overlay">
                {failed ? (
                  <a href={`https://www.youtube.com/shorts/${reel.id}`} target="_blank" rel="noreferrer" className="btn-gold" data-testid="reel-external">Watch on YouTube <ExternalLink size={12} /></a>
                ) : (
                  <button onClick={toggle} aria-label="Play" data-testid="reel-play-overlay" className="grid h-20 w-20 place-items-center rounded-full bg-gold text-black shadow-[0_0_40px_rgba(212,175,55,0.6)] transition-transform hover:scale-110"><Play size={30} /></button>
                )}
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pb-20">
              <p className="font-display text-lg uppercase leading-tight text-white" data-testid="reel-title">{reel.title}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-gold">{reel.channel}</p>
            </div>
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
              <Ctrl onClick={toggle} label={playing ? "Pause" : "Play"} testid="reel-play-btn">{playing ? <Pause size={16} /> : <Play size={16} />}</Ctrl>
              <Ctrl onClick={toggleMute} label={muted ? "Unmute" : "Mute"} testid="reel-mute-btn">{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</Ctrl>
              <Ctrl onClick={full} label="Fullscreen" testid="reel-fullscreen-btn"><Maximize size={16} /></Ctrl>
              <Ctrl onClick={() => choose((idx + 1) % REELS.length)} label="Next reel" testid="reel-next-btn"><ChevronRight size={16} /></Ctrl>
            </div>
          </div>
        </motion.div>

        <div className="flex w-full min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-3 lg:mx-auto lg:max-w-xs lg:flex-col lg:overflow-visible lg:pb-0" data-testid="reel-list">
          {REELS.map((r, i) => (
            <button key={r.id} onClick={() => choose(i)} data-testid={`reel-pick-${i}`} className={`w-[min(72vw,18rem)] shrink-0 snap-start rounded-lg border p-4 text-left transition-colors lg:w-full ${i === idx ? "border-gold bg-gold/10" : "border-white/10 hover:border-gold/50"}`}>
              <p className="font-mono text-[10px] text-gold">0{i + 1}</p>
              <p className="mt-1 text-sm text-white">{r.title}</p>
              <p className="font-mono text-[9px] uppercase text-white/50">{r.channel}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
