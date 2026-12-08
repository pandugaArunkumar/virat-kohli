import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { http } from "@/lib/api";
import { ALL_PAGES } from "@/lib/nav";

const GROUP_LABEL = { centuries: "Centuries", innings: "Innings & Matches", tournaments: "Tournaments", awards: "Awards", records: "Records", ipl_seasons: "IPL Seasons", iconic: "Iconic Innings", timeline: "Timeline", partnerships: "Partnerships" };

export default function CommandSearch({ open, setOpen }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    const down = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); } };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [setOpen]);

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      try { setResults((await http.get("/search", { params: { q } })).data.results); setErr(false); } catch { setErr(true); } finally { setLoading(false); }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  const go = (route) => { setOpen(false); setQ(""); nav(route); };
  const target = (g, r) => (g === "centuries" ? `/centuries?id=${r.id}` : g === "innings" ? `/matches?q=${encodeURIComponent(r.title.split(" vs ")[1] || "")}` : r.route);
  const pages = ALL_PAGES.filter((p) => p.label.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  const groups = Object.entries(results.reduce((a, r) => { (a[r.group] = a[r.group] || []).push(r); return a; }, {}));

  return (
    <CommandDialog open={open} onOpenChange={setOpen} shouldFilter={false}>
      <CommandInput data-testid="global-search-input" placeholder="Search matches, centuries, venues, opponents, years, records…" value={q} onValueChange={setQ} />
      <CommandList className="max-h-[60vh]">
        <CommandEmpty>{err ? "Search is unavailable right now — please try again." : loading ? "Searching the archive…" : "No results. Try “Pakistan”, “Adelaide” or “2016”."}</CommandEmpty>
        {pages.length > 0 && (
          <CommandGroup heading="Pages">
            {pages.map((p) => <CommandItem key={p.to} value={`page ${p.label}`} onSelect={() => go(p.to)} data-testid={`search-page-${p.to}`}>{p.label}<span className="ml-auto text-xs text-muted-foreground">{p.group}</span></CommandItem>)}
          </CommandGroup>
        )}
        {groups.map(([g, items]) => (
          <CommandGroup key={g} heading={GROUP_LABEL[g] || g}>
            {items.map((r) => (
              <CommandItem key={r.id} value={`${g} ${r.title} ${r.subtitle} ${r.id}`} onSelect={() => go(target(g, r))} data-testid={`search-result-${r.id}`}>
                <div className="flex flex-col"><span>{r.title}</span><span className="text-xs text-muted-foreground">{r.subtitle}</span></div>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
