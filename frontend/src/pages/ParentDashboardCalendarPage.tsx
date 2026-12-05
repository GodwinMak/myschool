// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { As, Ur, fn, gs, xn } from "./ParentDashboardHomePage";
import { VeComponent } from "./LandingPage";

export const B0 = {
  EVENT: "Event",
  HOLIDAY: "Holiday",
  EXAM: "Exam",
  SPORTS: "Sports",
  MEETING: "Meeting"
};

export const U0 = {
  EVENT: "bg-blue-100 text-blue-700",
  HOLIDAY: "bg-green-100 text-green-700",
  EXAM: "bg-red-100 text-red-700",
  SPORTS: "bg-amber-100 text-amber-700",
  MEETING: "bg-purple-100 text-purple-700"
};

export const j2 = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function ParentDashboardCalendarPage() {
  const [a, n] = React.useState(new Date().getFullYear());
  const [value, o] = React.useState("");
  const [c, m] = React.useState(null);
  const [h, x] = React.useState("");
  React.useEffect(() => {
    m(null);
    x("");
    axios.get(`${xn}/api/calendar`, {
      headers: fn(),
      params: {
        year: a
      }
    }).then(b => m(b.data.events)).catch(b => x(Ur(b, "Could not load the calendar")));
  }, [a]);
  const p = (c || []).filter(b => !value || b.kind === value);
  const g = {};
  p.forEach(b => {
    const j = Number(b.start_date.slice(5, 7)) - 1;
    (g[j] ||= []).push(b);
  });
  const y = "rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm w-40";
  return <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6"><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-2xl font-bold text-slate-900 dark:text-white">School calendar</h2><div className="flex gap-3"><VeComponent className={y} value={value} onChange={b => o(b.target.value)}><option value="">All kinds</option>{Object.entries(B0).map(([b, j]) => <option value={b} key={b}>{j}</option>)}</VeComponent><VeComponent className={y} value={String(a)} onChange={b => n(Number(b.target.value))}>{[a - 1, a, a + 1].filter((b, j, C) => C.indexOf(b) === j).map(b => <option value={b} key={b}>{b}</option>)}</VeComponent></div></div>{h ? <div className="text-sm text-red-600">{h}</div> : c ? p.length === 0 ? <As text="Nothing on the calendar for this selection." /> : Object.keys(g).map(Number).sort((b, j) => b - j).map(b => <section key={b}><h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">{j2[b]}{" "}{a}</h3><div className={`${gs} divide-y divide-slate-100 dark:divide-slate-800`}>{g[b].map(j => <div className="p-4 flex flex-wrap items-start justify-between gap-3 text-sm" key={j.id}><div className="min-w-0"><p className="font-semibold text-slate-900 dark:text-white">{j.title}</p><p className="text-xs text-slate-500">{[j.activity, j.participants, j.venue].filter(Boolean).join(" · ")}</p></div><div className="text-right shrink-0"><p className="text-slate-600 dark:text-slate-300">{j.start_date === j.end_date ? j.start_date : `${j.start_date} → ${j.end_date}`}</p><span className={`inline-block mt-1 text-xs font-bold px-2 py-0.5 rounded ${U0[j.kind] || U0.EVENT}`}>{B0[j.kind] || j.kind}</span></div></div>)}</div></section>) : <div className="text-sm text-slate-500">Loading...</div>}</div>;
}
