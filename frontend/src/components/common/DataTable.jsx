import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { EmptyState, SkeletonGrid, ErrorState } from "@/components/common/kit";

/* columns: [{key,label,render?,sortable?,className?}]  filters: [{key,label,options?:[], fn?:(row,val)=>bool}] */
export default function DataTable({ rows, columns, filters = [], searchKeys = [], pageSize = 15, testid = "data-table", loading, error, onRow, defaultSort, placeholder = "Search…" }) {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [vals, setVals] = useState({});
  const [sort, setSort] = useState(defaultSort || { key: null, dir: 1 });
  const [page, setPage] = useState(0);
  useEffect(() => { setQ(params.get("q") || ""); }, [params]);
  useEffect(() => setPage(0), [q, vals, sort]);

  const opts = useMemo(() => Object.fromEntries(filters.map((f) => [f.key, f.options || [...new Set(rows.map((r) => r[f.key]).filter((x) => x !== null && x !== undefined))].sort()])), [rows, filters]);
  const filtered = useMemo(() => {
    let out = rows.filter((r) => !q || searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(q.toLowerCase())));
    filters.forEach((f) => { const v = vals[f.key]; if (v && v !== "all") out = out.filter((r) => (f.fn ? f.fn(r, v) : String(r[f.key]) === v)); });
    if (sort.key) out = [...out].sort((a, b) => { const x = a[sort.key], y = b[sort.key]; if (x == null) return 1; if (y == null) return -1; return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; });
    return out;
  }, [rows, q, vals, sort, filters, searchKeys]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const view = filtered.slice(page * pageSize, page * pageSize + pageSize);

  if (loading) return <SkeletonGrid n={3} h="h-16" />;
  if (error) return <ErrorState />;
  return (
    <div data-testid={testid}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
          <input data-testid={`${testid}-search`} value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="field w-full pl-9" />
        </label>
        {filters.map((f) => (
          <select key={f.key} aria-label={f.label} data-testid={`${testid}-filter-${f.key}`} value={vals[f.key] || "all"} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} className="field pr-8">
            <option value="all">{f.label}: All</option>
            {opts[f.key].map((o) => <option key={String(o)} value={String(o)}>{String(o)}</option>)}
          </select>
        ))}
        <span className="font-mono text-xs text-dim" data-testid={`${testid}-count`}>{filtered.length} results</span>
      </div>
      {filtered.length === 0 ? <EmptyState /> : (
        <div className="glass overflow-x-auto rounded-lg">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="sticky top-0 bg-surface/90 backdrop-blur">
              <tr>{columns.map((c) => (
                <th key={c.key} className={`px-4 py-3 text-left font-mono text-[10px] font-normal uppercase tracking-[0.2em] text-dim ${c.className || ""}`}>
                  {c.sortable !== false ? (
                    <button data-testid={`${testid}-sort-${c.key}`} className="inline-flex items-center gap-1 hover:text-gold" onClick={() => setSort({ key: c.key, dir: sort.key === c.key ? -sort.dir : -1 })}>{c.label}<ArrowUpDown size={10} /></button>
                  ) : c.label}
                </th>))}</tr>
            </thead>
            <tbody>
              {view.map((r) => (
                <tr key={r.id} onClick={() => onRow?.(r)} data-testid={`${testid}-row-${r.id}`} className={`border-t border-line/5 transition-colors hover:bg-gold/5 ${onRow ? "cursor-pointer" : ""}`}>
                  {columns.map((c) => <td key={c.key} className={`px-4 py-3 ${c.className || ""}`}>{c.render ? c.render(r) : r[c.key] ?? <span className="font-mono text-[10px] uppercase text-dim/70">n/v</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-end gap-3 font-mono text-xs text-dim">
          <button data-testid={`${testid}-prev`} disabled={page === 0} onClick={() => setPage(page - 1)} className="chip disabled:opacity-30"><ChevronLeft size={12} /></button>
          <span data-testid={`${testid}-page`}>Page {page + 1} / {pages}</span>
          <button data-testid={`${testid}-next`} disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className="chip disabled:opacity-30"><ChevronRight size={12} /></button>
        </div>
      )}
    </div>
  );
}
