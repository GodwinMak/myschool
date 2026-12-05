// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export const xn = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const fn = () => ({
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`
});

export const ol = a => `TSh ${Math.round(a * 100) / 100 === Math.round(a) ? Math.round(a).toLocaleString("en-US") : a.toLocaleString("en-US", {
  minimumFractionDigits: 2
})}`;

export const gs = "rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1a2332] shadow-sm";

export const Ur = (a, n) => a?.response?.data?.message || n;

export const tc = () => {
  const [a, n] = React.useState(null);
  const [r, o] = React.useState("");
  React.useEffect(() => {
    axios.get(`${xn}/api/parent/portal/children`, {
      headers: fn()
    }).then(c => n(c.data)).catch(c => o(Ur(c, "Could not load your children")));
  }, []);
  return {
    data: a,
    error: r
  };
};

export const Lb = ({
  status,
  overdue
}) => {
  const r = overdue ? "Overdue" : status === "PAID" ? "Paid" : status === "PARTIAL" ? "Part paid" : "Unpaid";
  const o = overdue ? "bg-red-100 text-red-700" : status === "PAID" ? "bg-green-100 text-green-700" : status === "PARTIAL" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600";
  return <span className={`text-xs font-bold px-2 py-1 rounded ${o}`}>{r}</span>;
};

export const Mb = ({
  children,
  value,
  onChange
}) => <div className="flex flex-wrap gap-2">{children.map(o => <button onClick={() => onChange(o.id)} className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${o.id === value ? "bg-primary text-white border-primary" : "bg-white dark:bg-[#1a2332] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50"}`} key={o.id}>{o.name}{o.class_label ? ` · ${o.class_label}` : ""}</button>)}</div>;

export const As = ({
  text
}) => <div className={`${gs} p-8 text-center text-sm text-slate-500`}>{text}</div>;

export function ParentDashboardHomePage() {
  const {
    data,
    error
  } = tc();
  const [r, o] = React.useState([]);
  React.useEffect(() => {
    axios.get(`${xn}/api/calendar`, {
      headers: fn()
    }).then(c => {
      const m = new Date().toISOString().slice(0, 10);
      o(c.data.events.filter(h => h.end_date >= m).slice(0, 5));
    }).catch(() => o([]));
  }, []);
  return error ? <div className="p-8 text-sm text-red-600">{error}</div> : data ? <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-8"><div><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome</h2><p className="text-sm text-slate-500">{data.school}</p></div>{data.children.length === 0 ? <As text="No children are linked to your account yet. Ask the school office to link them." /> : <>{!data.structure_missing && <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{[["Fees for " + data.year, data.summary.total, ""], ["Paid", data.summary.paid, "text-green-600"], ["Balance", data.summary.balance, data.summary.balance > 0 ? "text-red-600" : "text-green-600"]].map(([c, m, h]) => <div className={`${gs} p-5`} key={c}><p className="text-xs uppercase tracking-wider text-slate-500">{c}</p><p className={`text-2xl font-bold mt-1 ${h}`}>{ol(m)}</p></div>)}</div>}<section><h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">My children</h3><div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">{data.children.map(c => <div className={`${gs} p-5 space-y-4`} key={c.id}><div className="flex items-start gap-4"><div className="h-14 w-14 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg shrink-0">{c.name.split(" ").filter(Boolean).slice(0, 2).map(m => m[0]).join("").toUpperCase()}</div><div className="min-w-0"><h4 className="font-bold text-slate-900 dark:text-white truncate">{c.name}</h4><p className="text-sm text-slate-500">{c.class_label || "No class this year"}{" · "}{c.residence === "BOARDING" ? "Boarding" : "Day"}</p>{c.admission_no && <p className="text-xs text-slate-400">{"Adm. "}{c.admission_no}</p>}</div></div>{c.fees && <div className="flex items-center justify-between text-sm"><span className="text-slate-500">{"Balance "}<b className="text-slate-900 dark:text-white">{ol(c.fees.balance)}</b></span><Lb status={c.fees.status} overdue={c.fees.overdue} /></div>}<div className="flex gap-3 text-sm font-medium"><Link className="text-primary hover:underline" to={`/parent-dashboard/fees?child=${c.id}`}>Fees</Link><Link className="text-primary hover:underline" to={`/parent-dashboard/reports?child=${c.id}`}>Report cards</Link></div></div>)}</div></section></>}<section><div className="flex items-center justify-between mb-4"><h3 className="text-lg font-bold text-slate-900 dark:text-white">Coming up at school</h3><Link to="/parent-dashboard/calendar" className="text-sm text-primary font-medium hover:underline">Full calendar</Link></div>{r.length === 0 ? <As text="No upcoming events." /> : <div className={`${gs} divide-y divide-slate-100 dark:divide-slate-800`}>{r.map(c => <div className="p-4 flex items-center justify-between gap-4 text-sm" key={c.id}><div className="min-w-0"><p className="font-semibold text-slate-900 dark:text-white truncate">{c.title}</p>{c.venue && <p className="text-xs text-slate-500">{c.venue}</p>}</div><p className="text-slate-500 shrink-0">{c.start_date === c.end_date ? c.start_date : `${c.start_date} → ${c.end_date}`}</p></div>)}</div>}</section></div> : <div className="p-8 text-sm text-slate-500">Loading...</div>;
}
