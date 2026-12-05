// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { As, Ur, fn, gs, tc, xn } from "./ParentDashboardHomePage";
import { Rt, js } from "./SystemAdminDashboardSchoolsPage";

export const w2 = {
  PRESENT: "bg-green-100 text-green-700",
  ABSENT: "bg-red-100 text-red-700",
  LATE: "bg-amber-100 text-amber-700",
  EXCUSED: "bg-blue-100 text-blue-700"
};

export function ParentDashboardAttendancePage() {
  const a = tc();
  const [n, r] = React.useState("");
  const [o, c] = React.useState(null);
  const [m, h] = React.useState("");
  const [x, p] = React.useState("");
  const g = React.useMemo(() => (o?.records || []).filter(j => `${j.subject} ${j.status} ${j.day}`.toLowerCase().includes(x.trim().toLowerCase())), [o, x]);
  const y = js(g, [x, n]);
  const b = n || a.data?.children[0]?.id || "";
  React.useEffect(() => {
    if (b) {
      c(null);
      h("");
      axios.get(`${xn}/api/attendance/students/${b}`, {
        headers: fn()
      }).then(j => c(j.data)).catch(j => h(Ur(j, "Could not load attendance")));
    }
  }, [b]);
  return <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6"><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-2xl font-bold text-slate-900 dark:text-white">{"Attendance "}<span className="text-sm font-normal text-slate-500">last 30 days</span></h2>{(a.data?.children.length || 0) > 1 && <select value={b} onChange={j => r(j.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm">{a.data.children.map(j => <option value={j.id} key={j.id}>{j.name}</option>)}</select>}</div>{a.data && !a.data.children.length ? <As text="No children are linked to your account yet." /> : m ? <div className="text-sm text-red-600">{m}</div> : o ? <><div className="grid grid-cols-3 gap-4">{[["Attendance", o.rate === null ? "—" : `${o.rate}%`], ["Absent", String(o.counts.ABSENT)], ["Late", String(o.counts.LATE)]].map(([j, C]) => <div className={`${gs} p-4`} key={j}><div className="text-xs text-slate-500">{j}</div><div className="text-2xl font-bold">{C}</div></div>)}</div><input value={x} onChange={j => p(j.target.value)} placeholder="Search subject, date or status" className="w-full sm:w-72 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />{o.records.length === 0 ? <As text="No attendance recorded yet." /> : g.length === 0 ? <As text="Nothing matches your search." /> : <div className={`${gs} divide-y divide-slate-100 dark:divide-slate-800`}>{y.slice.map((j, C) => <div className="flex items-center justify-between px-4 py-3" key={C}><div><div className="font-medium">{j.subject || "Lesson"}</div><div className="text-xs text-slate-500">{j.day}{j.start_time ? ` · ${j.start_time}` : ""}{j.note ? ` · ${j.note}` : ""}</div></div><span className={`text-xs font-bold px-2 py-1 rounded ${w2[j.status]}`}>{j.status.charAt(0) + j.status.slice(1).toLowerCase()}</span></div>)}<Rt page={y.page} pageSize={y.pageSize} total={y.total} onPage={y.setPage} onPageSize={y.setPageSize} noun="records" /></div>}</> : <div className="text-sm text-slate-500">Loading...</div>}</div>;
}
