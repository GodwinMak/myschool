// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { API_BASE_URL, Te, apiMessage, authHeaders, ub, usePermissions, xe, ye } from "./AdminDashboardLayout";
import { Hr } from "./AdminDashboardAcademicExamTypesPage";
import { VeComponent } from "./LandingPage";

export const Kk = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const ko = {
  HOLIDAY: {
    label: "Holiday",
    day: "rounded-full bg-red-100 text-red-600",
    box: "bg-red-50 dark:bg-red-900/20 text-red-600",
    badge: "bg-red-100 dark:bg-red-900/30 text-red-600"
  },
  EXAM: {
    label: "Exams",
    day: "bg-amber-100 text-amber-600 rounded-full",
    box: "bg-amber-50 dark:bg-amber-900/20 text-amber-600",
    badge: "bg-amber-100 dark:bg-amber-900/30 text-amber-600"
  },
  SPORTS: {
    label: "Sports",
    day: "bg-emerald-100 text-emerald-600 rounded-full",
    box: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600",
    badge: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600"
  },
  MEETING: {
    label: "Meeting",
    day: "bg-primary text-white rounded-full",
    box: "bg-primary/10 text-primary",
    badge: "bg-primary/20 text-primary"
  },
  EVENT: {
    label: "Event",
    day: "bg-slate-200 text-slate-700 rounded-full",
    box: "bg-slate-100 dark:bg-slate-800 text-slate-600",
    badge: "bg-slate-200 dark:bg-slate-700 text-slate-600"
  }
};

export const sg = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const Ik = (a, n) => new Date(Date.parse(a + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

export const Qk = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);

export const Jk = () => ({
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`
});

export const Zk = (a, n) => Math.round((Date.parse(n) - Date.parse(a)) / 864e5) + 1;

export const Pb = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const Wk = (a, n) => new Date(a, n + 1, 0).getDate();

export const eC = (a, n) => new Date(a, n, 1).getDay();

export const TCComponent = ({
  year,
  month,
  highlightDays = {}
}) => {
  const o = Wk(year, month);
  const c = eC(year, month);
  const m = [];
  for (let h = 0; h < c; h++) m.push(<div className="h-8" key={"empty-" + h} />);
  for (let h = 1; h <= o; h++) {
    const x = highlightDays[h];
    m.push(<div title={x?.title} className={"h-8 flex items-center justify-center text-sm font-medium " + (x ? x.className : "")} key={h}>{h}</div>);
  }
  return <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800"><div className="flex items-center justify-between mb-4 px-2"><h3 className="font-bold text-slate-800 dark:text-white">{Pb[month]}{" "}{year}</h3><button className="text-slate-400 hover:text-primary"><span className="material-symbols-outlined text-lg">more_horiz</span></button></div><div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-2"><div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div></div><div className="grid grid-cols-7 gap-1">{m}</div></div>;
};

export const SCComponent = () => {
  const a = usePermissions().can.edit_calendar;
  const n = useNavigate();
  const [year, o] = React.useState(new Date().getFullYear());
  const [c, m] = React.useState([]);
  const [h, x] = React.useState({
    HOLIDAY: true,
    EXAM: true,
    SPORTS: true,
    MEETING: true,
    EVENT: true
  });
  React.useEffect(() => {
    let N = true;
    axios.get(`${Kk}/api/calendar`, {
      headers: Jk(),
      params: {
        year
      }
    }).then(w => N && m(w.data.events)).catch(w => {
      if (N) {
        m([]);
        toast.error(w?.response?.data?.message || "Could not load the calendar");
      }
    });
    return () => {
      N = false;
    };
  }, [year]);
  const p = c.filter(N => h[N.kind]);
  const g = React.useMemo(() => {
    const N = {};
    p.forEach(w => {
      for (let _ = w.start_date; _ <= w.end_date; _ = Ik(_, 1)) {
        if (Number(_.slice(0, 4)) !== year) {
          continue;
        }
        const T = Number(_.slice(5, 7)) - 1;
        const k = Number(_.slice(8, 10));
        const O = N[T]?.[k];
        if (!(O && (O.className === ko.EXAM.day || O.className === ko.HOLIDAY.day) && w.kind === "EVENT")) {
          (N[T] = N[T] || {})[k] = {
            className: ko[w.kind].day,
            title: O ? `${O.title}; ${w.title}` : w.title
          };
        }
      }
    });
    return N;
  }, [p, year]);
  const y = Qk();
  const b = p.filter(N => N.end_date >= y).slice(0, 4);
  const j = b.length ? `Upcoming Events: ${sg[Number(b[0].start_date.slice(5, 7)) - 1]} ${b[0].start_date.slice(0, 4)}` : "Upcoming Events";
  const C = c.find(N => N.end_date >= y && /open|resume|reopen|report/i.test(N.title));
  return <><div className="px-4 sm:px-6 lg:px-8 py-8 overflow-y-auto"><div className="flex flex-col lg:flex-row gap-8"><aside className="w-full lg:w-64 flex flex-col gap-6">{a && <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800"><h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Navigation</h3><nav className="flex flex-col gap-2"><a className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary font-medium" href="#"><span className="material-symbols-outlined">calendar_month</span>Yearly View</a><Link className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" to="/admin-dashboard/academic/calendar"><span className="material-symbols-outlined">view_week</span>Monthly View</Link><a className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" href="#"><span className="material-symbols-outlined">event</span>My Schedule</a></nav></div>}<div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800"><h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Event Types</h3><div className="flex flex-col gap-3"><label className="flex items-center gap-3 cursor-pointer group"><div className="size-4 rounded bg-red-500" /><span className="text-sm font-medium text-slate-700 dark:text-slate-300">Holidays</span><input checked={h.HOLIDAY} onChange={N => x({
                  ...h,
                  HOLIDAY: N.target.checked
                })} className="ml-auto rounded border-slate-300 text-primary focus:ring-primary" type="checkbox" /></label><label className="flex items-center gap-3 cursor-pointer group"><div className="size-4 rounded bg-amber-500" /><span className="text-sm font-medium text-slate-700 dark:text-slate-300">Exams</span><input checked={h.EXAM} onChange={N => x({
                  ...h,
                  EXAM: N.target.checked
                })} className="ml-auto rounded border-slate-300 text-primary focus:ring-primary" type="checkbox" /></label><label className="flex items-center gap-3 cursor-pointer group"><div className="size-4 rounded bg-emerald-500" /><span className="text-sm font-medium text-slate-700 dark:text-slate-300">Sports Days</span><input checked={h.SPORTS} onChange={N => x({
                  ...h,
                  SPORTS: N.target.checked
                })} className="ml-auto rounded border-slate-300 text-primary focus:ring-primary" type="checkbox" /></label><label className="flex items-center gap-3 cursor-pointer group"><div className="size-4 rounded bg-primary" /><span className="text-sm font-medium text-slate-700 dark:text-slate-300">Meetings</span><input checked={h.MEETING} onChange={N => x({
                  ...h,
                  MEETING: N.target.checked
                })} className="ml-auto rounded border-slate-300 text-primary focus:ring-primary" type="checkbox" /></label><label className="flex items-center gap-3 cursor-pointer group"><div className="size-4 rounded bg-slate-400" /><span className="text-sm font-medium text-slate-700 dark:text-slate-300">Other events</span><input checked={h.EVENT} onChange={N => x({
                  ...h,
                  EVENT: N.target.checked
                })} className="ml-auto rounded border-slate-300 text-primary focus:ring-primary" type="checkbox" /></label></div></div>{a && C && <div className="bg-primary p-6 rounded-xl text-white shadow-lg shadow-primary/20"><h4 className="font-bold mb-2">{C.title}</h4><p className="text-sm text-white/80 mb-4">{new Date(C.start_date + "T00:00:00Z").toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC"
              })}{C.venue ? ` · ${C.venue}` : ""}</p><button onClick={() => n("/admin-dashboard/academic/calendar")} className="w-full bg-white text-primary text-sm font-bold py-2 rounded-lg hover:bg-slate-50 transition-colors">Learn More</button></div>}</aside><div className="flex-1 min-w-0"><div className="flex flex-wrap items-center justify-between gap-4 mb-6"><div><h1 className="text-3xl font-black text-slate-900 dark:text-white leading-tight flex items-center gap-3"><button type="button" aria-label="Previous year" className="text-slate-400 hover:text-primary" onClick={() => o(N => N - 1)}><span className="material-symbols-outlined">chevron_left</span></button>{"Academic Calendar "}{year}<button type="button" aria-label="Next year" className="text-slate-400 hover:text-primary" onClick={() => o(N => N + 1)}><span className="material-symbols-outlined">chevron_right</span></button></h1><p className="text-slate-500 dark:text-slate-400">Manage and track all scheduled school activities.</p></div><div className="flex items-center gap-3"><button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors"><span className="material-symbols-outlined text-xl">picture_as_pdf</span>Download PDF</button>{a && <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors" onClick={() => n("/admin-dashboard/academic/calendar?add=1")}><span className="material-symbols-outlined text-xl">add</span>Add Event</button>}</div></div><div className="max-h-[800px] overflow-y-auto pr-2 -mr-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800"><div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-4">{Pb.map((N, month) => <TCComponent year={year} month={month} highlightDays={g[month] || {}} key={N} />)}</div></div><div className="mt-12"><div className="flex items-center justify-between mb-6"><h2 className="text-xl font-bold">{j}</h2><Link className="text-primary text-sm font-bold hover:underline" to="/admin-dashboard/academic/calendar">View All</Link></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{b.length === 0 && <p className="text-sm text-slate-500">No upcoming events{c.length === 0 ? ` in ${year}` : ""}.</p>}{b.map(N => {
                const w = ko[N.kind];
                const _ = Zk(N.start_date, N.end_date);
                return <div className="flex gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow" key={N.id}><div className={`flex flex-col items-center justify-center size-16 rounded-lg shrink-0 ${w.box}`}><span className="text-xs font-bold uppercase">{sg[Number(N.start_date.slice(5, 7)) - 1]}</span><span className="text-2xl font-black">{N.start_date.slice(8, 10)}</span></div><div className="flex-1 min-w-0"><div className="flex items-center gap-2 mb-1"><span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${w.badge}`}>{w.label}</span><span className="text-slate-400 text-xs">{"• "}{_ === 1 ? "All Day" : _ === 7 ? "1 Week" : `${_} Days`}</span></div><h4 className="font-bold text-slate-800 dark:text-white">{N.title}</h4><p className="text-sm text-slate-500 line-clamp-1">{[N.activity, N.venue].filter(Boolean).join(" · ") || N.participants}</p></div></div>;
              })}</div></div></div></div></div></>;
};

export const aC = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];

export const Co = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const vr = a => {
  const n = a % 100;
  return n >= 11 && n <= 13 ? `${a}th` : `${a}${["th", "st", "nd", "rd"][a % 10 > 3 ? 0 : a % 10]}`;
};

export const xm = a => ({
  y: Number(a.slice(0, 4)),
  m: Number(a.slice(5, 7)) - 1,
  d: Number(a.slice(8, 10))
});

export const lC = (a, n) => {
  const r = xm(a);
  const o = xm(n);
  if (a === n) {
    return `${vr(r.d)} ${Co[r.m]} ${r.y}`;
  }
  if (r.y === o.y && r.m === o.m) {
    const c = o.d - r.d === 1 ? " & " : " – ";
    return `${vr(r.d)}${c}${vr(o.d)} ${Co[r.m]} ${r.y}`;
  }
  return `${vr(r.d)} ${Co[r.m]}${r.y === o.y ? "" : " " + r.y} – ${vr(o.d)} ${Co[o.m]} ${o.y}`;
};

export const ag = a => ({
  title: "",
  start_date: `${a}-01-01`,
  end_date: "",
  kind: "EVENT",
  participants: "",
  activity: "",
  venue: ""
});

export const NCComponent = () => {
  const a = React.useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);
  const n = a?.role === "ADMIN";
  const r = a?.school?.school_name || "School";
  const [o, c] = React.useState(new Date().getFullYear());
  const [m, h] = React.useState(null);
  const [x, p] = React.useState(null);
  const [g, y] = React.useState(false);
  const [value, j] = React.useState("ALL");
  const [C, N] = useSearchParams();
  React.useEffect(() => {
    if (C.get("add") === "1" && n) {
      p(ag(new Date().getFullYear()));
      N({}, {
        replace: true
      });
    }
  }, [C, n, N]);
  const w = React.useCallback(async () => {
    h(null);
    try {
      const M = await axios.get(`${API_BASE_URL}/api/calendar`, {
        headers: authHeaders(),
        params: {
          year: o
        }
      });
      h(M.data.events);
    } catch (M) {
      toast.error(apiMessage(M, "Could not load the calendar"));
      h([]);
    }
  }, [o]);
  React.useEffect(() => {
    w();
  }, [w]);
  const _ = (m || []).filter(M => value === "ALL" || M.kind === value);
  const T = React.useMemo(() => {
    const M = {};
    _.forEach(V => {
      const ee = xm(V.start_date);
      const le = ee.y < o ? 0 : ee.m;
      (M[le] = M[le] || []).push(V);
    });
    return M;
  }, [_, o]);
  const k = async M => {
    if (M.preventDefault(), !x) {
      return;
    }
    y(true);
    const V = {
      ...x,
      end_date: x.end_date || x.start_date
    };
    try {
      if (x.id) {
        await axios.put(`${API_BASE_URL}/api/calendar/${x.id}`, V, {
          headers: authHeaders()
        });
      } else {
        await axios.post(`${API_BASE_URL}/api/calendar`, V, {
          headers: authHeaders()
        });
      }
      toast.success(x.id ? "Event updated" : "Event added");
      p(null);
      await w();
    } catch (ee) {
      toast.error(apiMessage(ee, "Could not save the event"));
    } finally {
      y(false);
    }
  };
  const O = async M => {
    if (window.confirm(`Delete "${M.title}"?`)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/calendar/${M.id}`, {
          headers: authHeaders()
        });
        toast.success("Event deleted");
        await w();
      } catch (V) {
        toast.error(apiMessage(V, "Could not delete the event"));
      }
    }
  };
  const B = M => p({
    id: M.id,
    title: M.title,
    start_date: M.start_date,
    end_date: M.end_date === M.start_date ? "" : M.end_date,
    kind: M.kind,
    participants: M.participants,
    activity: M.activity,
    venue: M.venue
  });
  const S = n ? 6 : 5;
  return <Hr backTo="/admin-dashboard" backLabel="Dashboard" title="School calendar" help="The events of the year. Exams on the calendar are used when you create exams, so the type and the days match." actions={n && <button type="button" onClick={() => p(ag(o))} className="px-4 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm inline-flex items-center gap-2"><span className="material-symbols-outlined text-lg">add</span>Add event</button>}><div className={`${ye} overflow-hidden`}><div className="px-6 pt-6 pb-4 text-center"><h3 className="text-xl font-bold text-slate-900 dark:text-white">{r}{" Events Calendar "}{o}</h3><div className="mt-4 flex flex-wrap items-center justify-center gap-3"><button type="button" aria-label="Previous year" className="h-9 w-9 rounded-lg border border-slate-200 hover:bg-slate-50" onClick={() => c(M => M - 1)}>‹</button><span className="font-bold text-slate-800 w-14 text-center">{o}</span><button type="button" aria-label="Next year" className="h-9 w-9 rounded-lg border border-slate-200 hover:bg-slate-50" onClick={() => c(M => M + 1)}>›</button><VeComponent className={`${xe} !w-auto`} value={value} onChange={M => j(M.target.value)} aria-label="Show"><option value="ALL">All events</option><option value="EXAM">Exams only</option><option value="HOLIDAY">School closed only</option><option value="MEETING">Meetings only</option><option value="SPORTS">Sports days only</option><option value="EVENT">Other events</option></VeComponent></div></div><div className="overflow-x-auto"><table className="w-full text-sm min-w-[760px]"><thead><tr className="bg-primary text-white text-left text-xs font-bold tracking-wider"><th className="px-5 py-3 w-[22%]">DATE</th><th className="px-4 py-3 w-[22%]">EVENTS</th><th className="px-4 py-3 w-[20%]">PARTICIPANTS</th><th className="px-4 py-3 w-[22%]">ACTIVITY</th><th className="px-4 py-3">VENUE</th>{n && <th className="px-3 py-3 w-20" />}</tr></thead><tbody>{!m && <tr><td colSpan={S} className="px-6 py-10 text-center text-slate-500">Loading...</td></tr>}{m && _.length === 0 && <tr><td colSpan={S} className="px-6 py-10 text-center text-slate-500">{"No events in "}{o}.{n ? " Use Add event to start the calendar." : ""}</td></tr>}{aC.map((M, V) => T[V] ? [<tr className="bg-primary/10" key={`m${V}`}><td colSpan={S} className="px-5 py-3 text-center font-bold tracking-[0.25em] text-primary">{M}</td></tr>, ...T[V].map(ee => <tr className={`border-b border-slate-100 align-top ${ee.kind === "HOLIDAY" ? "bg-slate-50/70" : ""}`} key={ee.id}><td className="px-5 py-3 font-bold text-primary whitespace-nowrap">{lC(ee.start_date, ee.end_date)}</td><td className="px-4 py-3 font-semibold text-slate-900">{ee.title}{ee.kind === "EXAM" && <span className="ml-2 align-middle px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-semibold">Exam</span>}{ee.kind === "EXAM" && ee.exams > 0 && <Link to="/admin-dashboard/academic/exams" className="ml-2 align-middle text-[11px] font-semibold text-slate-500 hover:text-primary">{ee.exams}{" exam"}{ee.exams === 1 ? "" : "s"}</Link>}</td><td className="px-4 py-3 text-slate-600">{ee.participants}</td><td className="px-4 py-3 text-slate-600">{ee.activity || "None"}</td><td className="px-4 py-3 text-slate-600">{ee.venue}</td>{n && <td className="px-3 py-3 whitespace-nowrap text-right"><button type="button" aria-label={`Edit ${ee.title}`} className="p-1 text-slate-400 hover:text-primary" onClick={() => B(ee)}><span className="material-symbols-outlined text-lg">edit</span></button><button type="button" aria-label={`Delete ${ee.title}`} className="p-1 text-slate-400 hover:text-red-600" onClick={() => O(ee)}><span className="material-symbols-outlined text-lg">delete</span></button></td>}</tr>)] : null)}</tbody></table></div></div>{x && <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => !g && p(null)}><form onSubmit={k} onClick={M => M.stopPropagation()} className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 space-y-4"><div className="flex items-start justify-between"><h3 className="text-lg font-bold text-slate-900 dark:text-white">{x.id ? "Edit event" : "Add event"}</h3><button type="button" onClick={() => p(null)} className="text-slate-400 hover:text-slate-700" aria-label="Close">✕</button></div><div><label className={Te}>Event</label><input className={xe} required={true} maxLength={150} value={x.title} onChange={M => p({
            ...x,
            title: M.target.value
          })} placeholder="e.g. Mid-term examinations" /></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label className={Te}>Date (first day)</label><input type="date" className={xe} required={true} value={x.start_date} onChange={M => p({
              ...x,
              start_date: M.target.value,
              end_date: x.end_date && x.end_date < M.target.value ? "" : x.end_date
            })} /></div><div><label className={Te}>Last day (if more than one day)</label><input type="date" className={xe} min={x.start_date} value={x.end_date} onChange={M => p({
              ...x,
              end_date: M.target.value
            })} /></div></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label className={Te}>Kind</label><VeComponent className={xe} value={x.kind} onChange={M => p({
              ...x,
              kind: M.target.value
            })}><option value="EVENT">Event</option><option value="MEETING">Meeting</option><option value="SPORTS">Sports day</option><option value="HOLIDAY">School closed / holiday</option><option value="EXAM">Exam</option></VeComponent></div>{x.kind === "EXAM" && <p className="text-xs text-slate-500 self-end pb-2">An exam on the calendar becomes a type of examination, so exams are created from it.</p>}</div><div><label className={Te}>Participants</label><input className={xe} maxLength={200} value={x.participants} onChange={M => p({
            ...x,
            participants: M.target.value
          })} placeholder="e.g. All students and teachers" /></div><div><label className={Te}>Activity</label><input className={xe} maxLength={300} value={x.activity} onChange={M => p({
            ...x,
            activity: M.target.value
          })} placeholder="e.g. Class test" /></div><div><label className={Te}>Venue</label><input className={xe} maxLength={150} value={x.venue} onChange={M => p({
            ...x,
            venue: M.target.value
          })} placeholder="e.g. Classes, School, School closed" /></div><div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => p(null)} className="px-4 py-2.5 text-sm text-slate-600">Cancel</button><button disabled={g || !x.title.trim() || !x.start_date} className="px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm disabled:opacity-60">{g ? "Saving..." : "Save"}</button></div></form></div>}</Hr>;
};

export const Yu = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const Fu = () => ({
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`
});

export const Us = "w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";

export const lg = "rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5";

export const ng = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null") || {};
  } catch {
    return {};
  }
};

export function ProfilePage() {
  const a = usePermissions();
  const [n, r] = React.useState({
    first_name: "",
    middle_name: "",
    last_name: "",
    phone: "",
    gender: ""
  });
  const [o, c] = React.useState("");
  const [m, h] = React.useState("");
  const [x, p] = React.useState(false);
  const [g, y] = React.useState({
    current_password: "",
    new_password: "",
    confirm: ""
  });
  const [b, j] = React.useState(false);
  React.useEffect(() => {
    axios.get(`${Yu}/api/user/me`, {
      headers: Fu()
    }).then(k => {
      const O = k.data?.user ?? k.data ?? {};
      r({
        first_name: O.first_name || "",
        middle_name: O.middle_name || "",
        last_name: O.last_name || "",
        phone: O.phone || "",
        gender: O.gender || ""
      });
      c(O.email || "");
      h(O.username || "");
    }).catch(() => toast.error("Could not load your profile"));
  }, []);
  const C = async k => {
    k.preventDefault();
    p(true);
    try {
      const O = await axios.patch(`${Yu}/api/user/me`, n, {
        headers: Fu()
      });
      localStorage.setItem("user", JSON.stringify({
        ...ng(),
        ...O.data.user
      }));
      window.dispatchEvent(new Event("storage"));
      toast.success("Profile saved");
    } catch (O) {
      toast.error(O?.response?.data?.message || "Could not save");
    } finally {
      p(false);
    }
  };
  const N = async k => {
    if (k.preventDefault(), g.new_password !== g.confirm) {
      return toast.error("The new passwords do not match");
    }
    j(true);
    try {
      await axios.patch(`${Yu}/api/user/me/password`, {
        current_password: g.current_password,
        new_password: g.new_password
      }, {
        headers: Fu()
      });
      y({
        current_password: "",
        new_password: "",
        confirm: ""
      });
      toast.success("Password changed");
    } catch (O) {
      toast.error(O?.response?.data?.message || "Could not change password");
    } finally {
      j(false);
    }
  };
  const w = k => O => r({
    ...n,
    [k]: O.target.value
  });
  const _ = "block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1";
  const T = [n.first_name, n.last_name].filter(Boolean).map(k => k[0]).join("").toUpperCase() || "U";
  return <div className="flex-1 overflow-y-auto p-6 lg:p-8"><ToastContainer position="top-right" /><div className="max-w-3xl mx-auto space-y-6"><div className="flex items-center gap-4"><div className="h-16 w-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-bold">{T}</div><div><h1 className="text-2xl font-bold text-slate-900 dark:text-white">My profile</h1><p className="text-sm text-slate-500">{ng().role === "PARENT" ? "Parent" : ub(a)}{" · "}{o}</p></div></div><form onSubmit={C} className={`${lg} space-y-4`}><div className="grid sm:grid-cols-3 gap-4"><div><label className={_}>First name *</label><input className={Us} value={n.first_name} onChange={w("first_name")} required={true} /></div><div><label className={_}>Middle name</label><input className={Us} value={n.middle_name} onChange={w("middle_name")} /></div><div><label className={_}>Last name *</label><input className={Us} value={n.last_name} onChange={w("last_name")} required={true} /></div></div><div className="grid sm:grid-cols-2 gap-4"><div><label className={_}>Phone</label><input className={Us} value={n.phone} onChange={w("phone")} placeholder="0712 345 678" /></div><div><label className={_}>Gender</label><VeComponent className={Us} value={n.gender} onChange={w("gender")}><option value="">Select…</option><option value="MALE">Male</option><option value="FEMALE">Female</option></VeComponent></div><div><label className={_}>Email</label><input className={`${Us} opacity-60`} value={o} disabled={true} /></div><div><label className={_}>Username</label><input className={`${Us} opacity-60`} value={m} disabled={true} /></div></div><p className="text-xs text-slate-500">Your email, username and role are set by the school administrator.</p><div className="flex justify-end"><button disabled={x} className="rounded-lg bg-primary text-white px-4 py-2 text-sm font-semibold disabled:opacity-60">{x ? "Saving…" : "Save changes"}</button></div></form><form onSubmit={N} className={`${lg} space-y-4`}><h2 className="font-semibold text-slate-900 dark:text-white">Change password</h2><div><label className={_}>Current password</label><input type="password" autoComplete="current-password" className={Us} value={g.current_password} onChange={k => y({
            ...g,
            current_password: k.target.value
          })} required={true} /></div><div className="grid sm:grid-cols-2 gap-4"><div><label className={_}>New password (8+ characters)</label><input type="password" autoComplete="new-password" minLength={8} className={Us} value={g.new_password} onChange={k => y({
              ...g,
              new_password: k.target.value
            })} required={true} /></div><div><label className={_}>Confirm new password</label><input type="password" autoComplete="new-password" minLength={8} className={Us} value={g.confirm} onChange={k => y({
              ...g,
              confirm: k.target.value
            })} required={true} /></div></div><div className="flex justify-end"><button disabled={b} className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold disabled:opacity-60">{b ? "Changing…" : "Change password"}</button></div></form></div></div>;
}
