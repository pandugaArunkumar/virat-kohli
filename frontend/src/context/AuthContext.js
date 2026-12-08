import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { http } from "@/lib/api";

const Ctx = createContext(null);
const LS = "kk-fan-v1";
const readLocal = () => { try { return JSON.parse(localStorage.getItem(LS)) || { bookmarks: [], quiz_results: [] }; } catch { return { bookmarks: [], quiz_results: [] }; } };

export const BADGES = [
  { id: "debut", name: "Debutant", desc: "Complete your first quiz", test: (f) => f.quiz_results.length >= 1 },
  { id: "century", name: "Century Maker", desc: "Score 100% in any quiz", test: (f) => f.quiz_results.some((r) => r.score === r.total && r.total > 0) },
  { id: "chase", name: "Chase Master", desc: "Complete 5 quizzes", test: (f) => f.quiz_results.length >= 5 },
  { id: "eighteen", name: "The 18 Club", desc: "Get 18 correct answers in total", test: (f) => f.quiz_results.reduce((a, r) => a + r.score, 0) >= 18 },
  { id: "collector", name: "Archivist", desc: "Bookmark 5 innings or moments", test: (f) => f.bookmarks.length >= 5 },
  { id: "rcb", name: "Ee Sala Cup Namde", desc: "Ace the RCB quiz", test: (f) => f.quiz_results.some((r) => r.category === "rcb" && r.score === r.total) },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fan, setFan] = useState(readLocal());

  const loadFan = useCallback(async (u) => {
    if (!u) { setFan(readLocal()); return; }
    const local = readLocal();
    if (local.bookmarks.length || local.quiz_results.length) {
      try {
        for (const b of local.bookmarks) await http.post("/me/bookmarks", b);
        local.bookmarks = [];
        while (local.quiz_results.length) { const r = local.quiz_results[0]; await http.post("/me/quiz-results", { category: r.category, score: r.score, total: r.total }); local.quiz_results.shift(); }
        localStorage.removeItem(LS);
        toast.success("Your guest progress was saved to your account");
      } catch { localStorage.setItem(LS, JSON.stringify(local)); }
    }
    const { data } = await http.get("/me/fan");
    setFan({ bookmarks: data.bookmarks, quiz_results: data.quiz_results });
  }, []);

  const checkAuth = useCallback(async () => {
    try { const { data } = await http.get("/auth/me"); setUser(data || null); await loadFan(data || null).catch(() => setFan(readLocal())); }
    catch { setUser(null); setFan(readLocal()); }
    finally { setLoading(false); }
  }, [loadFan]);

  useEffect(() => {
    // CRITICAL: If returning from OAuth callback, skip the /me check; AuthCallback handles it.
    if (window.location.hash?.includes("session_id=")) { setLoading(false); return; }
    checkAuth();
  }, [checkAuth]);

  const login = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const target = window.location.pathname === "/" ? "/profile" : window.location.pathname + window.location.search;
    sessionStorage.setItem("kk-login-return", target);
    const redirectUrl = window.location.origin + target;
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };
  const logout = async () => { await http.post("/auth/logout"); setUser(null); setFan(readLocal()); toast("Signed out"); };

  const saveLocal = (next) => { localStorage.setItem(LS, JSON.stringify(next)); setFan(next); };
  const isBookmarked = (id) => fan.bookmarks.some((b) => b.item_id === id);
  const toggleBookmark = async (item) => {
    const on = isBookmarked(item.item_id);
    try {
      if (user) {
        if (on) await http.delete(`/me/bookmarks/${item.item_id}`); else await http.post("/me/bookmarks", item);
        await loadFan(user);
      } else {
        saveLocal({ ...fan, bookmarks: on ? fan.bookmarks.filter((b) => b.item_id !== item.item_id) : [...fan.bookmarks, item] });
      }
      toast(on ? "Removed from your watchlist" : "Saved to your watchlist");
    } catch { toast.error("Couldn't update your watchlist — please sign in again"); }
  };
  const recordQuiz = async (r) => {
    const entry = { ...r, at: new Date().toISOString() };
    try {
      if (user) { await http.post("/me/quiz-results", r); await loadFan(user); }
      else saveLocal({ ...fan, quiz_results: [entry, ...fan.quiz_results] });
    } catch { toast.error("Couldn't save your score — please sign in again"); return; }
    const before = BADGES.filter((b) => b.test(fan)).map((b) => b.id);
    const after = { ...fan, quiz_results: [entry, ...fan.quiz_results] };
    BADGES.filter((b) => b.test(after) && !before.includes(b.id)).forEach((b) => toast.success(`Badge unlocked: ${b.name}`));
  };

  return (
    <Ctx.Provider value={{ user, setUser, loading, login, logout, fan, isBookmarked, toggleBookmark, recordQuiz, loadFan }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
