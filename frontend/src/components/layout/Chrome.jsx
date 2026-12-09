import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { groupFor, labelFor } from "@/lib/nav";
import { useContent, fmtDate, http } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

function SyncBadge() {
  const { data } = useQuery({ queryKey: ["sync-status"], queryFn: async () => (await http.get("/sync/status")).data });
  if (!data) return null;
  const live = data.configured && data.last_success;
  return (
    <p className="mt-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-dim" data-testid="sync-status">
      <span className={`h-2 w-2 rounded-full ${live ? "bg-emerald-500" : "bg-zinc-500"}`} />
      {live ? `Auto-sync active · ${data.provider} · last ${fmtDate(data.last_success)}` : data.configured ? `Auto-sync configured · awaiting first successful sync` : "Auto-sync not configured — data shown is the last verified snapshot"}
    </p>
  );
}

export function Breadcrumbs({ extra }) {
  const { pathname } = useLocation();
  if (pathname === "/") return null;
  const label = extra || labelFor(pathname) || pathname.split("/").filter(Boolean).pop();
  return (
    <nav aria-label="Breadcrumb" data-testid="breadcrumbs" className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-dim">
      <Link to="/" className="hover:text-gold">Home</Link><ChevronRight size={11} />
      {groupFor(pathname) && <><span>{groupFor(pathname)}</span><ChevronRight size={11} /></>}
      <span className="text-gold">{label}</span>
    </nav>
  );
}

export function Footer() {
  const { items } = useContent("meta");
  const meta = items[0];
  return (
    <footer className="relative border-t border-line/10 px-4 py-12 sm:px-5 sm:py-16 lg:px-10" data-testid="site-footer">
      <div className="mx-auto grid max-w-[1500px] gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="display text-4xl sm:text-6xl"><span className="gold-text">VIRAT</span><span className="text-rcb">VERSE</span></p>
          <p className="mt-4 font-serif text-xl italic text-ink/80 sm:text-2xl">18 is not just a number. It is a legacy.</p>
          <p className="mt-6 max-w-lg text-sm text-dim">An independent fan archive. Not affiliated with Virat Kohli, BCCI, ICC, IPL or RCB. Statistics are compiled from public sources (ESPNcricinfo, ICC, IPL, Wikipedia) and, when configured, auto-synced from CricketData.org; values we could not verify are labelled “Not verified”. Photographs are real, freely licensed images from Wikimedia Commons, credited on each image and in the Gallery.</p>
          <SyncBadge />
        </div>
        <div className="space-y-2 text-sm">
          <p className="eyebrow mb-3">Sources</p>
          {meta && Object.entries(meta.sources).slice(0, 6).map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer" className="block text-dim hover:text-gold">{new URL(v).hostname.replace("www.", "")} · {k}</a>)}
        </div>
        <div className="space-y-2 text-sm">
          <p className="eyebrow mb-3">Archive</p>
          <p data-testid="data-updated" className="text-dim">Data last updated: <span className="text-ink">{meta ? fmtDate(meta.data_updated) : "…"}</span></p>
          <Link to="/admin" data-testid="footer-admin-link" className="block text-dim hover:text-gold">Data management (admin)</Link>
          <Link to="/profile" className="block text-dim hover:text-gold">My fan profile</Link>
        </div>
      </div>
    </footer>
  );
}
