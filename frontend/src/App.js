import { lazy, Suspense, useState, useEffect, useRef } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "@/components/ui/sonner";
import Navbar from "@/components/layout/Navbar";
import CommandSearch from "@/components/layout/CommandSearch";
import { Footer } from "@/components/layout/Chrome";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { http } from "@/lib/api";

const L = (f, name) => lazy(() => f().then((m) => ({ default: m[name] || m.default })));
const P = {
  Home: L(() => import("@/pages/Home"), "default"),
  Biography: L(() => import("@/pages/Biography"), "default"),
  Career: L(() => import("@/pages/Career"), "CareerOverview"),
  Format: L(() => import("@/pages/Career"), "FormatPage"),
  Centuries: L(() => import("@/pages/Centuries"), "default"),
  Fifties: L(() => import("@/pages/Archives"), "HalfCenturies"),
  Matches: L(() => import("@/pages/Archives"), "MatchArchive"),
  RCB: L(() => import("@/pages/RCB"), "RCBLegacy"),
  Season: L(() => import("@/pages/RCB"), "RCBSeason"),
  IPL: L(() => import("@/pages/RCB"), "IPLCareer"),
  Pak: L(() => import("@/pages/Pakistan2022"), "default"),
  WorldCups: L(() => import("@/pages/Tournaments"), "WorldCups"),
  AsiaCup: L(() => import("@/pages/Tournaments"), "AsiaCup"),
  ICC: L(() => import("@/pages/Tournaments"), "ICCEvents"),
  Domestic: L(() => import("@/pages/Tournaments"), "Domestic"),
  Records: L(() => import("@/pages/Records"), "Records"),
  Awards: L(() => import("@/pages/Records"), "Awards"),
  Captaincy: L(() => import("@/pages/Records"), "Captaincy"),
  Iconic: L(() => import("@/pages/Moments"), "Iconic"),
  Chase: L(() => import("@/pages/Moments"), "ChaseMaster"),
  Rivalries: L(() => import("@/pages/Moments"), "Rivalries"),
  Partnerships: L(() => import("@/pages/Moments"), "Partnerships"),
  Fitness: L(() => import("@/pages/Lifestyle"), "Fitness"),
  Jerseys: L(() => import("@/pages/Lifestyle"), "Jerseys"),
  Gallery: L(() => import("@/pages/Lifestyle"), "Gallery"),
  Videos: L(() => import("@/pages/Lifestyle"), "Videos"),
  Quiz: L(() => import("@/pages/Quiz"), "Quiz"),
  Profile: L(() => import("@/pages/Quiz"), "FanProfile"),
  Lab: L(() => import("@/pages/StatsLab"), "default"),
  Admin: L(() => import("@/pages/Admin"), "default"),
};

const ROUTES = [
  ["/", P.Home], ["/biography", P.Biography], ["/career", P.Career], ["/test", P.Format, { fmt: "test" }], ["/odi", P.Format, { fmt: "odi" }], ["/t20i", P.Format, { fmt: "t20i" }],
  ["/centuries", P.Centuries], ["/half-centuries", P.Fifties], ["/matches", P.Matches], ["/rcb", P.RCB], ["/rcb/season/:year", P.Season], ["/ipl", P.IPL],
  ["/pakistan-2022", P.Pak], ["/world-cups", P.WorldCups], ["/asia-cup", P.AsiaCup], ["/icc-events", P.ICC], ["/domestic", P.Domestic], ["/records", P.Records],
  ["/awards", P.Awards], ["/captaincy", P.Captaincy], ["/iconic", P.Iconic], ["/chase-master", P.Chase], ["/rivalries", P.Rivalries], ["/partnerships", P.Partnerships],
  ["/fitness", P.Fitness], ["/jerseys", P.Jerseys], ["/gallery", P.Gallery], ["/videos", P.Videos], ["/quiz", P.Quiz], ["/profile", P.Profile], ["/stats-lab", P.Lab], ["/admin", P.Admin],
];

const Loader = () => (
  <div className="grid min-h-screen place-items-center" data-testid="page-loader">
    <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.4 }} className="display gold-text text-8xl">18</motion.span>
  </div>
);

function AuthCallback() {
  const loc = useLocation();
  const nav = useNavigate();
  const { setUser, loadFan } = useAuth();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const sid = new URLSearchParams(loc.hash.slice(1)).get("session_id");
    const target = sessionStorage.getItem("kk-login-return") || "/profile";
    http.post("/auth/session", { session_id: sid })
      .then(async ({ data }) => { setUser(data); await loadFan(data); sessionStorage.removeItem("kk-login-return"); window.history.replaceState(null, "", target); nav(target, { replace: true }); })
      .catch(() => { sessionStorage.removeItem("kk-login-return"); nav("/profile", { replace: true }); });
  }, [loc.hash, nav, setUser, loadFan]);
  return <Loader />;
}

const NotFound = () => (
  <div className="grid min-h-[80vh] place-items-center text-center" data-testid="not-found">
    <div><p className="display gold-text text-9xl">404</p><p className="mt-4 font-serif text-2xl italic">Even the King gets out sometimes.</p><Link to="/" className="btn-gold mt-8">Back to the crease</Link></div>
  </div>
);

function ProtectedRoute({ children }) {
  const { user, loading, login } = useAuth();
  if (loading) return <Loader />;
  if (!user) {
    return (
      <div data-testid="login-required" className="force-dark grid min-h-[72vh] place-items-center px-5 py-24">
        <div className="glass max-w-lg rounded-lg p-8 text-center">
          <p className="eyebrow">Member access</p>
          <h1 className="display mt-4 text-4xl text-white">Sign in to continue</h1>
          <p className="mt-4 font-serif text-xl italic text-ink/80">Sign in with Google to explore the Viratverse archive and keep your quiz progress and watchlist.</p>
          <button onClick={login} className="btn-solid mt-8" data-testid="login-required-btn">Sign in with Google</button>
        </div>
      </div>
    );
  }
  return children;
}

function Shell() {
  const loc = useLocation();
  const [search, setSearch] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  if (loc.hash?.includes("session_id=")) return <AuthCallback />;
  return (
    <div className="grain min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-gold focus:px-4 focus:py-2 focus:text-black">Skip to content</a>
      <Navbar onSearch={() => setSearch(true)} />
      <CommandSearch open={search} setOpen={setSearch} />
      <AnimatePresence mode="wait">
        <motion.main id="main" key={loc.pathname} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}>
          <Suspense fallback={<Loader />}>
            <Routes location={loc}>
              {ROUTES.map(([path, C, props]) => {
                const page = <C {...(props || {})} />;
                const element = path === "/" || path === "/admin" ? page : <ProtectedRoute>{page}</ProtectedRoute>;
                return <Route key={path} path={path} element={element} />;
              })}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <Toaster theme="dark" position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider><Shell /></AuthProvider>
    </BrowserRouter>
  );
}
