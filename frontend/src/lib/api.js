import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { PHOTOS } from "@/lib/photos";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
export const http = axios.create({ baseURL: API, withCredentials: true });

export function useContent(col, params = {}) {
  const q = useQuery({
    queryKey: ["content", col, params],
    queryFn: async () => (await http.get(`/content/${col}`, { params })).data,
  });
  return { items: q.data?.items || [], total: q.data?.total || 0, isLoading: q.isLoading, error: q.error, refetch: q.refetch };
}

export function useDoc(col, id) {
  return useQuery({ queryKey: ["doc", col, id], queryFn: async () => (await http.get(`/content/${col}/${id}`)).data });
}

export const IMG = Object.fromEntries(Object.entries(PHOTOS).map(([k, v]) => [k, v.src]));
export const photoFor = (src) => Object.values(PHOTOS).find((p) => p.src === src);

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
export const countBy = (arr, fn) => Object.entries(arr.reduce((a, x) => { const k = fn(x); a[k] = (a[k] || 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));
