import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Lock, Save, Trash2, Plus } from "lucide-react";
import { PageHero, Section, Loadable } from "@/components/common/kit";
import { http, useContent, IMG } from "@/lib/api";

function Editor({ col, adminKey }) {
  const q = useContent(col);
  const qc = useQueryClient();
  const [sel, setSel] = useState(null);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("");
  const open = (doc) => { setSel(doc?.id || "new-item"); setText(JSON.stringify(doc || { id: "new-item", title: "" }, null, 2)); };
  const save = async () => {
    let body;
    try { body = JSON.parse(text); } catch { toast.error("Invalid JSON"); return; }
    const id = body.id || sel;
    try { await http.put(`/admin/content/${col}/${id}`, body, { headers: { "X-Admin-Key": adminKey } }); toast.success("Saved"); qc.invalidateQueries(); setSel(id); }
    catch (e) { toast.error(e.response?.data?.detail || "Save failed"); }
  };
  const del = async () => {
    if (!window.confirm(`Delete ${sel}?`)) return;
    try { await http.delete(`/admin/content/${col}/${sel}`, { headers: { "X-Admin-Key": adminKey } }); toast.success("Deleted"); qc.invalidateQueries(); setSel(null); setText(""); }
    catch (e) { toast.error(e.response?.data?.detail || "Delete failed"); }
  };
  const rows = q.items.filter((d) => `${d.id} ${d.title || ""}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <div className="glass max-h-[70vh] overflow-y-auto rounded-lg p-3">
        <div className="mb-3 flex gap-2"><input className="field flex-1" placeholder="Filter…" value={filter} onChange={(e) => setFilter(e.target.value)} data-testid="admin-filter" /><button className="chip" onClick={() => open(null)} data-testid="admin-new"><Plus size={12} /></button></div>
        <Loadable q={q}>{rows.map((d) => <button key={d.id} onClick={() => open(d)} data-testid={`admin-item-${d.id}`} className={`block w-full truncate rounded px-3 py-2 text-left text-sm hover:bg-gold/10 ${sel === d.id ? "text-gold" : ""}`}>{d.title || d.id}<span className="block font-mono text-[10px] text-dim">{d.id}</span></button>)}</Loadable>
      </div>
      <div>
        {sel ? (<>
          <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className="field h-[60vh] w-full py-3 font-mono text-xs" data-testid="admin-json" />
          <div className="mt-3 flex gap-3"><button onClick={save} className="btn-solid" data-testid="admin-save"><Save size={14} /> Save</button>{q.items.some((d) => d.id === sel) && <button onClick={del} className="btn-gold" data-testid="admin-delete"><Trash2 size={14} /> Delete</button>}</div>
        </>) : <p className="text-dim">Select a record to edit, or + to add one. Saving updates the site and the “last updated” date immediately.</p>}
      </div>
    </div>
  );
}

function SyncPanel({ adminKey }) {
  const [logs, setLogs] = useState([]);
  const h = { headers: { "X-Admin-Key": adminKey } };
  const load = async () => setLogs((await http.get("/admin/sync-logs", h)).data);
  const run = async () => { await http.post("/admin/sync", {}, h); toast("Sync started — refresh logs in a few seconds"); setTimeout(load, 4000); };
  return (
    <div className="glass mb-8 rounded-lg p-6" data-testid="sync-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="font-display text-xl uppercase">Automatic cricket data sync</p><p className="text-xs text-dim">CricketData.org · runs every 6 hours via the platform scheduler · key stored on the backend only</p></div>
        <div className="flex gap-2"><button onClick={run} className="btn-solid" data-testid="sync-run-btn">Run sync now</button><button onClick={load} className="btn-gold" data-testid="sync-logs-btn">Load logs</button></div>
      </div>
      {logs.length > 0 && <div className="mt-4 max-h-64 space-y-2 overflow-y-auto font-mono text-xs" data-testid="sync-logs">{logs.map((l, i) => (
        <div key={i} className="rounded border border-line/10 p-3"><span className={l.status === "ok" ? "text-emerald-500" : l.status === "not_configured" ? "text-dim" : "text-rcb"}>{l.status}</span> · {l.trigger} · {l.started_at?.slice(0, 19)} · {l.hits} API hits
          {l.changes?.length > 0 && <p className="text-ink/80">{l.changes.join(" | ")}</p>}{l.errors?.length > 0 && <p className="text-rcb">{l.errors.join(" | ")}</p>}</div>))}</div>}
    </div>
  );
}

function UserPanel({ adminKey }) {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const pageCount = Math.max(1, Math.ceil(users.length / pageSize));
  const visibleUsers = users.slice((page - 1) * pageSize, page * pageSize);

  const loadUsers = () => {
    setLoading(true);
    http.get("/admin/users", { headers: { "X-Admin-Key": adminKey } })
      .then(({ data }) => {
        setUsers(data.users);
        setTotal(data.total);
        setPage((current) => Math.min(current, Math.max(1, Math.ceil(data.users.length / pageSize))));
      })
      .catch(() => toast.error("Could not load Google account users"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminKey]);

  return (
    <div className="glass mb-8 rounded-lg p-6" data-testid="admin-users-panel">
      <div className="flex items-end justify-between gap-4">
        <div><p className="font-display text-xl uppercase">Google account users</p><p className="text-xs text-dim">Users who signed in through Google</p></div>
        <div className="flex items-center gap-3">
          <button onClick={loadUsers} className="btn-gold" type="button" data-testid="admin-users-refresh">Refresh</button>
          <p className="display text-4xl gold-text" data-testid="admin-users-total">{loading ? "…" : total}</p>
        </div>
      </div>
      <div className="mt-5">
        {loading ? <p className="text-dim">Loading users…</p> : users.length === 0 ? <p className="text-dim">No Google users have signed in yet.</p> : (
          <>
            <div className="space-y-2">
              {visibleUsers.map((u) => (
                <div key={u.user_id} className="grid gap-3 rounded border border-line/10 p-4 md:grid-cols-[minmax(180px,1fr)_minmax(220px,1.2fr)_repeat(4,minmax(70px,.35fr))]" data-testid={`admin-user-${u.user_id}`}>
                  <p className="font-medium">{u.name}</p>
                  <p className="break-all text-sm text-dim">{u.email}</p>
                  <p className="text-xs"><span className="text-dim">Logins</span><br />{u.login_count || 1}</p>
                  <p className="text-xs"><span className="text-dim">Quizzes</span><br />{u.quiz_count}</p>
                  <p className="text-xs"><span className="text-dim">Bookmarks</span><br />{u.bookmark_count}</p>
                  <p className="text-xs"><span className="text-dim">Last login</span><br />{u.last_login_at ? u.last_login_at.slice(0, 10) : "—"}</p>
                </div>
              ))}
            </div>
            {pageCount > 1 && (
              <div className="mt-5 flex flex-wrap items-center justify-end gap-2" data-testid="admin-users-pagination">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="chip disabled:cursor-not-allowed disabled:opacity-40" data-testid="admin-users-prev">Previous</button>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                  <button key={p} onClick={() => setPage(p)} aria-current={page === p ? "page" : undefined} className={`chip min-w-9 justify-center ${page === p ? "border-gold bg-gold/10 text-gold" : ""}`} data-testid={`admin-users-page-${p}`}>{p}</button>
                ))}
                <button onClick={() => setPage((p) => Math.min(pageCount, p + 1))} disabled={page === pageCount} className="chip disabled:cursor-not-allowed disabled:opacity-40" data-testid="admin-users-next">Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function Admin() {
  const [key, setKey] = useState(sessionStorage.getItem("kk-admin") || "");
  const [ok, setOk] = useState(false);
  const [cols, setCols] = useState([]);
  const [col, setCol] = useState("centuries");
  const verify = async (e) => {
    e?.preventDefault();
    try { const { data } = await http.post("/admin/verify", {}, { headers: { "X-Admin-Key": key } }); sessionStorage.setItem("kk-admin", key); setCols(data.collections); setOk(true); }
    catch (error) {
      const status = error?.response?.status;
      if (status === 401) {
        sessionStorage.removeItem("kk-admin");
        toast.error("Wrong admin password");
      } else if (status) {
        toast.error(`Admin verification failed (HTTP ${status})`);
      } else {
        toast.error("Could not reach the admin service. Check that the backend is running.");
      }
    }
  };
  return (
    <div data-testid="admin-page">
      <PageHero eyebrow="Data management" title="Archive control room" subtitle="Update statistics, records, seasons and stories without touching the frontend." image={IMG.captain2} />
      <Section>
        {!ok ? (
          <form onSubmit={verify} className="glass mx-auto max-w-md rounded-lg p-8" data-testid="admin-login-form">
            <Lock className="text-gold" /><p className="mt-4 font-display text-2xl uppercase">Admin access</p>
            <input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Admin password" className="field mt-6 w-full" data-testid="admin-password-input" />
            <button className="btn-solid mt-4 w-full justify-center" data-testid="admin-login-btn">Enter</button>
          </form>
        ) : (<>
          <UserPanel adminKey={key} />
          <SyncPanel adminKey={key} />
          <div className="mb-6 flex flex-wrap gap-2">{cols.map((c) => <button key={c} data-active={col === c} onClick={() => setCol(c)} className="chip" data-testid={`admin-col-${c}`}>{c}</button>)}</div>
          <Editor key={col} col={col} adminKey={key} />
        </>)}
      </Section>
    </div>
  );
}
