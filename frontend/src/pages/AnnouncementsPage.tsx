// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL, Ab, authHeaders } from "./AdminDashboardLayout";
import { VeComponent } from "./LandingPage";

export const rC = {
  PARENTS: "Parents",
  TEACHERS: "Teachers",
  ALL: "Parents & teachers",
  SELECTED: "Chosen people"
};

export const Eo = (a, n) => a?.response?.data?.message || n;

export const AnnouncementsPage = () => {
  const [a, n] = React.useState(null);
  const [r, o] = React.useState(false);
  const [c, m] = React.useState("");
  const [h, x] = React.useState("");
  const [p, g] = React.useState("");
  const [value, b] = React.useState("ALL");
  const [j, C] = React.useState(false);
  const [N, w] = React.useState([]);
  const [_, T] = React.useState("");
  const [k, O] = React.useState("");
  const [B, S] = React.useState({});
  const M = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null")?.role || "";
    } catch {
      return "";
    }
  })();
  const V = React.useCallback(() => {
    axios.get(`${API_BASE_URL}/api/announcements`, {
      headers: authHeaders()
    }).then(A => {
      n(A.data.announcements);
      o(!!A.data.can_post);
      m("");
    }).catch(A => m(Eo(A, "Could not load announcements")));
  }, []);
  React.useEffect(V, [V]);
  Ab(V);
  React.useEffect(() => {
    if (!r || value !== "SELECTED") {
      return;
    }
    const A = setTimeout(() => {
      axios.get(`${API_BASE_URL}/api/announcements/recipients`, {
        headers: authHeaders(),
        params: {
          q: _,
          role: k
        }
      }).then(z => w(z.data.people || [])).catch(z => toast.error(Eo(z, "Could not load the people list")));
    }, 250);
    return () => clearTimeout(A);
  }, [r, value, _, k]);
  const ee = A => S(z => {
    const R = {
      ...z
    };
    if (R[A.id]) {
      delete R[A.id];
    } else {
      R[A.id] = A;
    }
    return R;
  });
  const le = Object.keys(B);
  const U = async () => {
    C(true);
    try {
      const A = await axios.post(`${API_BASE_URL}/api/announcements`, {
        title: h,
        body: p,
        audience: value,
        ...(value === "SELECTED" ? {
          recipient_ids: le
        } : {})
      }, {
        headers: authHeaders()
      });
      toast.success(`Sent to ${A.data.notified} ${A.data.notified === 1 ? "person" : "people"}`);
      x("");
      g("");
      S({});
      V();
    } catch (A) {
      toast.error(Eo(A, "Could not send the announcement"));
    }
    C(false);
  };
  const X = async A => {
    if (window.confirm(`Delete "${A.title}"?`)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/announcements/${A.id}`, {
          headers: authHeaders()
        });
        V();
      } catch (z) {
        toast.error(Eo(z, "Could not delete"));
      }
    }
  };
  const P = "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm";
  return <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6"><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Announcements</h2>{r && <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 max-w-3xl"><p className="font-bold text-slate-900 dark:text-white">New announcement</p><div className="flex flex-wrap gap-3"><input className={`${P} flex-1 min-w-[200px]`} placeholder="Title" maxLength={150} value={h} onChange={A => x(A.target.value)} /><VeComponent className={`${P} w-56`} value={value} onChange={A => b(A.target.value)}><option value="ALL">{"Parents & teachers"}</option><option value="PARENTS">Parents only</option><option value="TEACHERS">Teachers only</option><option value="SELECTED">Chosen people...</option></VeComponent></div>{value === "SELECTED" && <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2"><div className="flex flex-wrap gap-2"><input className={`${P} flex-1 min-w-[180px]`} placeholder="Search by name, email or child's name" value={_} onChange={A => T(A.target.value)} /><VeComponent className={`${P} w-40`} value={k} onChange={A => O(A.target.value)}><option value="">Everyone</option><option value="PARENT">Parents</option><option value="TEACHER">Teachers</option></VeComponent></div><div className="flex items-center justify-between text-xs text-slate-500"><span>{le.length}{" chosen"}</span><span className="flex gap-3"><button type="button" className="text-primary font-semibold" onClick={() => S(A => ({
              ...A,
              ...Object.fromEntries(N.map(z => [z.id, z]))
            }))}>Choose all shown</button>{le.length > 0 && <button type="button" className="text-slate-500 font-semibold" onClick={() => S({})}>Clear</button>}</span></div><div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">{N.length === 0 ? <p className="py-4 text-center text-sm text-slate-500">No one found.</p> : N.map(A => <label className="flex items-center gap-3 py-2 cursor-pointer" key={A.id}><input type="checkbox" checked={!!B[A.id]} onChange={() => ee(A)} /><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-900 dark:text-white truncate">{A.name}</span><span className="block text-xs text-slate-500 truncate">{A.role === "PARENT" ? `Parent${A.children.length ? " of " + A.children.join(", ") : ""}` : "Teacher"}</span></span></label>)}</div></div>}<textarea className={P} rows={4} placeholder="Write the message..." maxLength={5e3} value={p} onChange={A => g(A.target.value)} /><button disabled={j || h.trim().length < 2 || p.trim().length < 2 || value === "SELECTED" && le.length === 0} onClick={U} className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-bold disabled:opacity-50">{j ? "Sending..." : "Send announcement"}</button><p className="text-xs text-slate-500">Everyone it is addressed to gets a notification, and a push on their phone.</p></div>}{c ? <div className="text-sm text-red-600">{c}</div> : a ? a.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 max-w-3xl">No announcements yet.</div> : <div className="space-y-3 max-w-3xl">{a.map(A => <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5" key={A.id}><div className="flex items-start justify-between gap-3"><p className="font-bold text-slate-900 dark:text-white">{A.title}</p><span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary whitespace-nowrap">{A.audience === "SELECTED" && A.recipient_count != null ? `${A.recipient_count} chosen` : rC[A.audience]}</span></div><p className="mt-2 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{A.body}</p>{A.to && <p className="mt-2 text-xs text-slate-500">{"To: "}{A.to}</p>}<div className="mt-3 flex items-center justify-between text-xs text-slate-500"><span>{[A.author_name, A.author_role].filter(Boolean).join(" · ")}{" · "}{new Date(A.created_at).toLocaleString()}</span>{(A.mine || M === "ADMIN") && r && <button onClick={() => X(A)} className="text-red-600 font-semibold">Delete</button>}</div></div>)}</div> : <div className="text-sm text-slate-500">Loading...</div>}</div>;
};
