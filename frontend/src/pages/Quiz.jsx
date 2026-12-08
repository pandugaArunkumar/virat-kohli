import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, RotateCcw, LogIn, LogOut, Lock, Trash2 } from "lucide-react";
import { PageHero, Section, Loadable, Stat } from "@/components/common/kit";
import { useContent, IMG, fmtDate } from "@/lib/api";
import { useAuth, BADGES } from "@/context/AuthContext";

const CATS = [["all", "Kohli Trivia Challenge"], ["career", "Career"], ["records", "Records"], ["worldcup", "World Cup"], ["rcb", "RCB"], ["innings", "Guess the innings"], ["score", "Guess the score"]];
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);

function QuizRunner({ questions, category, onDone }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = questions[i];
  const choose = (k) => { if (pick !== null) return; setPick(k); if (k === q.answer) setScore((s) => s + 1); };
  const next = () => {
    if (i + 1 >= questions.length) { setDone(true); onDone({ category, score, total: questions.length }); return; }
    setI(i + 1); setPick(null);
  };
  if (done) return (
    <div className="glass rounded-lg p-10 text-center" data-testid="quiz-result">
      <p className="eyebrow">Final score</p><p className="display mt-4 text-8xl gold-text" data-testid="quiz-score">{score}/{questions.length}</p>
      <p className="mt-4 font-serif text-2xl italic">{score === questions.length ? "A perfect century. The King would approve." : score >= questions.length / 2 ? "A fighting fifty — solid knock." : "Early wicket. Back to the nets!"}</p>
    </div>
  );
  return (
    <div className="glass rounded-lg p-6 lg:p-10" data-testid="quiz-runner">
      <div className="mb-6 flex items-center justify-between font-mono text-xs text-dim"><span data-testid="quiz-progress">Question {i + 1} / {questions.length}</span><span>Score {score}</span></div>
      <div className="mb-8 h-1 rounded bg-line/10"><motion.div className="h-1 rounded bg-gold" animate={{ width: `${((i + (pick !== null)) / questions.length) * 100}%` }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <p className="display text-2xl lg:text-4xl" data-testid="quiz-question">{q.question}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {q.options.map((o, k) => {
              const state = pick === null ? "" : k === q.answer ? "border-emerald-500 bg-emerald-500/10" : k === pick ? "border-rcb bg-rcb/10" : "opacity-50";
              return <button key={o} onClick={() => choose(k)} data-testid={`quiz-option-${k}`} className={`flex items-center justify-between rounded-lg border border-line/15 p-4 text-left transition-colors hover:border-gold ${state}`}>{o}{pick !== null && k === q.answer && <Check size={16} className="text-emerald-400" />}{pick === k && k !== q.answer && <X size={16} className="text-rcb" />}</button>;
            })}
          </div>
          {pick !== null && <div className="mt-6 flex flex-wrap items-center justify-between gap-4"><p className="text-sm text-dim" data-testid="quiz-explain">{q.explain}</p><button onClick={next} className="btn-solid" data-testid="quiz-next">{i + 1 >= questions.length ? "See score" : "Next"}</button></div>}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function TimelineChallenge({ events }) {
  const [order, setOrder] = useState([]);
  const [pool, setPool] = useState(() => shuffle(events));
  const [checked, setChecked] = useState(false);
  const correct = checked && order.every((e, i) => e === events[i]);
  const reset = () => { setOrder([]); setPool(shuffle(events)); setChecked(false); };
  return (
    <div className="glass rounded-lg p-6" data-testid="timeline-challenge">
      <p className="text-sm text-dim">Tap the events in chronological order — earliest first.</p>
      <div className="mt-4 flex flex-wrap gap-2">{pool.filter((e) => !order.includes(e)).map((e) => <button key={e} onClick={() => setOrder([...order, e])} className="chip hover:border-gold" data-testid={`tc-pick-${e.replace(/\W+/g, "-")}`}>{e}</button>)}</div>
      <ol className="mt-6 space-y-2">{order.map((e, i) => <li key={e} className={`flex gap-3 rounded border p-3 text-sm ${checked ? (e === events[i] ? "border-emerald-500/50" : "border-rcb/50") : "border-line/10"}`}><span className="font-mono text-gold">{i + 1}</span>{e}</li>)}</ol>
      <div className="mt-6 flex gap-3">
        <button disabled={order.length !== events.length} onClick={() => setChecked(true)} className="btn-solid disabled:opacity-40" data-testid="tc-check">Check order</button>
        <button onClick={reset} className="btn-gold" data-testid="tc-reset"><RotateCcw size={14} /> Reset</button>
      </div>
      {checked && <p className="mt-4 font-display text-2xl uppercase" data-testid="tc-result">{correct ? "Perfect timing — like a cover drive." : "Not quite. Red rows are out of place."}</p>}
    </div>
  );
}

export function Quiz() {
  const q = useContent("quiz");
  const meta = useContent("meta");
  const { recordQuiz } = useAuth();
  const [cat, setCat] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const questions = useMemo(() => (cat === "all" ? shuffle(q.items).slice(0, 10) : q.items.filter((x) => x.category === cat)), [cat, q.items, runKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div data-testid="quiz-page">
      <PageHero eyebrow="Fan zone" title="The Kohli Trivia Challenge" subtitle="Career, records, World Cups, RCB — earn badges as you go." image={IMG.crowd} />
      <Section eyebrow="Choose a quiz" title="Pick your format">
        <div className="mb-8 flex flex-wrap gap-2">{CATS.map(([k, l]) => <button key={k} data-active={cat === k} onClick={() => { setCat(k); setRunKey(runKey + 1); }} className="chip" data-testid={`quiz-cat-${k}`}>{l}</button>)}</div>
        <Loadable q={q}>{cat ? <QuizRunner key={`${cat}-${runKey}`} questions={questions} category={cat} onDone={recordQuiz} /> : <div className="glass rounded-lg p-10 text-center text-dim" data-testid="quiz-empty">Select a quiz above to begin. Your scores and badges are saved {""}<Link to="/profile" className="text-gold">to your fan profile</Link>.</div>}</Loadable>
      </Section>
      <Section eyebrow="Timeline challenge" title="Put the career in order">{meta.items[0] && <TimelineChallenge events={meta.items[0].timeline_challenge} />}</Section>
    </div>
  );
}

export function FanProfile() {
  const { user, loading, login, logout, fan, toggleBookmark } = useAuth();
  const correct = fan.quiz_results.reduce((a, r) => a + r.score, 0);
  return (
    <div data-testid="profile-page">
      <PageHero eyebrow="Fan zone" title={user ? `Welcome, ${user.name.split(" ")[0]}` : "Your fan profile"} subtitle={user ? user.email : "Playing as a guest — progress is saved on this device. Sign in to keep it across devices."} image={IMG.fan} tone="rcb">
        <div className="mt-6">{loading ? null : user ? <button onClick={logout} className="btn-gold" data-testid="logout-btn"><LogOut size={14} /> Sign out</button> : <button onClick={login} className="btn-solid" data-testid="login-btn"><LogIn size={14} /> Sign in with Google</button>}</div>
      </PageHero>
      <Section>
        <div className="grid gap-3 sm:grid-cols-3"><Stat label="Quizzes completed" value={fan.quiz_results.length} accent="text-gold" testid="profile-quizzes" /><Stat label="Correct answers" value={correct} testid="profile-correct" /><Stat label="Watchlist" value={fan.bookmarks.length} testid="profile-bookmarks" /></div>
      </Section>
      <Section eyebrow="Achievements" title="Fan badges">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((b) => { const on = b.test(fan); return (
            <div key={b.id} className={`rounded-lg border p-6 transition-colors ${on ? "border-gold bg-gradient-to-br from-gold/20 to-transparent" : "glass opacity-60"}`} data-testid={`badge-${b.id}`} data-unlocked={on}>
              <div className="flex items-center justify-between"><p className="font-display text-2xl uppercase">{b.name}</p>{on ? <span className="display text-3xl gold-text">18</span> : <Lock size={16} className="text-dim" />}</div>
              <p className="mt-2 text-sm text-dim">{b.desc}</p>
            </div>); })}
        </div>
      </Section>
      <Section eyebrow="Watchlist" title="Bookmarked innings & moments">
        {fan.bookmarks.length === 0 ? <p className="text-dim" data-testid="watchlist-empty">No bookmarks yet — tap the bookmark icon on any century, innings or moment.</p> : (
          <div className="grid gap-3 md:grid-cols-2" data-testid="watchlist">{fan.bookmarks.map((b) => (
            <div key={b.item_id} className="glass flex items-center justify-between rounded-lg p-4"><Link to={b.route} className="hover:text-gold">{b.title}<span className="ml-2 font-mono text-[10px] uppercase text-dim">{b.kind}</span></Link>
              <button onClick={() => toggleBookmark(b)} aria-label="Remove" className="text-dim hover:text-rcb" data-testid={`remove-bookmark-${b.item_id}`}><Trash2 size={14} /></button></div>))}</div>
        )}
      </Section>
      <Section eyebrow="History" title="Quiz results">
        {fan.quiz_results.length === 0 ? <p className="text-dim">No quizzes yet. <Link to="/quiz" className="text-gold">Start one →</Link></p> : (
          <div className="glass divide-y divide-line/5 rounded-lg">{fan.quiz_results.slice(0, 15).map((r, i) => <div key={i} className="flex justify-between p-4 text-sm"><span className="capitalize">{r.category === "all" ? "Trivia Challenge" : r.category}</span><span className="font-mono text-gold">{r.score}/{r.total}</span><span className="text-dim">{fmtDate(r.at)}</span></div>)}</div>
        )}
      </Section>
    </div>
  );
}
