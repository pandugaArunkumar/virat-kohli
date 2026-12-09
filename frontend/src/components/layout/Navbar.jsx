import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Search, Sun, Moon, User, ChevronDown } from "lucide-react";
import { NAV } from "@/lib/nav";
import { useAuth } from "@/context/AuthContext";

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function ThemeToggle() {
  const [light, setLight] = useState(() => localStorage.getItem("kk-theme") === "light");
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    document.documentElement.classList.toggle("dark", !light);
    localStorage.setItem("kk-theme", light ? "light" : "dark");
  }, [light]);
  return (
    <button data-testid="theme-toggle" aria-label="Toggle theme" onClick={() => setLight(!light)} className="grid h-10 w-10 place-items-center rounded-full border border-line/15 text-dim hover:text-gold">
      {light ? <Moon size={15} /> : <Sun size={15} />}
    </button>
  );
}

function MegaMenu({ group, onClose }) {
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
      className="absolute left-1/2 top-full mt-3 w-[min(560px,90vw)] -translate-x-1/2 glass rounded-lg p-6 shadow-2xl" data-testid={`mega-${slugify(group.group)}`}>
      <p className="eyebrow mb-4">{group.accent}</p>
      <div className="grid grid-cols-2 gap-1">
        {group.items.map((i) => (
          <NavLink key={i.to} to={i.to} end onClick={onClose} data-testid={`nav-link-${slugify(i.label)}`}
            className={({ isActive }) => `rounded px-3 py-2 text-sm transition-colors hover:bg-line/5 hover:text-gold ${isActive ? "text-gold" : "text-ink/80"}`}>
            {i.label}
          </NavLink>
        ))}
      </div>
    </motion.div>
  );
}

export default function Navbar({ onSearch }) {
  const [open, setOpen] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  const { user } = useAuth();
  useEffect(() => { setOpen(null); setMobile(false); }, [loc.pathname]);
  useEffect(() => { document.body.style.overflow = mobile ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [mobile]);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 30); window.addEventListener("scroll", f); return () => window.removeEventListener("scroll", f); }, []);
  const activeGroup = NAV.find((g) => g.items.some((i) => i.to === loc.pathname && i.to !== "/"))?.group;

  return (
    <header data-top={!scrolled && !mobile} className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || mobile ? "glass border-x-0 border-t-0" : "bg-gradient-to-b from-black/70 to-transparent"}`} onMouseLeave={() => setOpen(null)}>
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-3 sm:px-5 lg:px-10">
        <Link to="/" data-testid="nav-logo" className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <img src="/18logo.jpg" alt="18 Virat Kohli logo" className="h-8 w-8 shrink-0 rounded-full object-contain sm:h-10 sm:w-10" />
          <span className="truncate font-display text-[10px] uppercase tracking-[0.15em] text-ink sm:text-sm sm:tracking-[0.3em]">Viratverse <span className="hidden text-dim lg:inline">— 18 is a legacy</span></span>
        </Link>
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
          {NAV.map((g) => (
            <div key={g.group} className="relative" onMouseEnter={() => setOpen(g.group)}>
              <button data-testid={`nav-group-${slugify(g.group)}`} onClick={() => setOpen(open === g.group ? null : g.group)} aria-expanded={open === g.group}
                className={`flex items-center gap-1 rounded-full px-3 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors hover:text-gold ${activeGroup === g.group ? "text-gold" : "text-ink/75"}`}>
                {g.group} <ChevronDown size={12} />
              </button>
              <AnimatePresence>{open === g.group && <MegaMenu group={g} onClose={() => setOpen(null)} />}</AnimatePresence>
            </div>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button data-testid="open-search-btn" aria-label="Search archive" onClick={onSearch} className="flex h-10 w-10 items-center justify-center gap-2 rounded-full border border-line/15 text-xs text-dim hover:text-gold sm:h-9 sm:w-auto sm:px-3">
            <Search size={14} /> <span className="hidden md:inline">Search</span> <kbd className="hidden rounded bg-line/10 px-1.5 font-mono text-[10px] md:inline">⌘K</kbd>
          </button>
          <ThemeToggle />
          <Link to="/profile" data-testid="nav-profile-btn" className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-line/15 text-dim hover:text-gold sm:h-9 sm:w-9" aria-label="Fan profile">
            {user?.picture ? <img src={user.picture} alt="" className="h-full w-full object-cover" /> : <User size={15} />}
          </Link>
          <button data-testid="mobile-menu-btn" className="grid h-10 w-10 place-items-center rounded-full border border-line/15 xl:hidden sm:h-9 sm:w-9" onClick={() => setMobile(!mobile)} aria-label={mobile ? "Close menu" : "Open menu"}>
            {mobile ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mobile && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-line/10 bg-base px-5 pb-[calc(3rem+env(safe-area-inset-bottom))] xl:hidden" data-testid="mobile-menu">
            {NAV.map((g) => (
              <div key={g.group} className="mt-6">
                <p className="eyebrow mb-2">{g.group}</p>
                <div className="grid grid-cols-2 gap-1">
                  {g.items.map((i) => <NavLink key={i.to} end to={i.to} data-testid={`mobile-link-${slugify(i.label)}`} className={({ isActive }) => `flex min-h-11 items-center rounded-md px-2 text-sm transition-colors hover:bg-line/5 ${isActive ? "bg-gold/10 font-medium text-gold" : "text-ink/80"}`}>{i.label}</NavLink>)}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
