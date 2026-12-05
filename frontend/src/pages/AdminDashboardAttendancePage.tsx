// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL, Te, apiMessage, authHeaders, usePermissions, xe, ye } from "./AdminDashboardLayout";
import { Rt, js } from "./SystemAdminDashboardSchoolsPage";
import { VeComponent } from "./LandingPage";

export const H0 = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const q0 = a => a ? new Date(a).toLocaleTimeString("en-GB", {
  hour: "2-digit",
  minute: "2-digit"
}) : "—";

export const Ts = () => ({
  headers: authHeaders()
});

export const im = (a = new Date()) => new Date(a.getTime() + 3 * 36e5).toISOString().slice(0, 10);

export const S2 = ({
  admin
}) => {
  const [n, r] = React.useState(im());
  const [o, c] = React.useState(null);
  const [m, h] = React.useState("");
  const x = React.useMemo(() => (o || []).filter(w => w.name.toLowerCase().includes(m.trim().toLowerCase())), [o, m]);
  const p = js(x, [m, n]);
  const [g, y] = React.useState(null);
  const [b, j] = React.useState({
    lat: "",
    lng: "",
    radius_m: "150"
  });
  React.useEffect(() => {
    c(null);
    axios.get(`${API_BASE_URL}/api/attendance/teachers`, {
      ...Ts(),
      params: {
        date: n
      }
    }).then(w => c(w.data.teachers)).catch(w => toast.error(apiMessage(w, "Could not load teachers")));
  }, [n]);
  React.useEffect(() => {
    axios.get(`${API_BASE_URL}/api/attendance/geo`, Ts()).then(w => {
      y(w.data.geo);
      if (w.data.geo) {
        j({
          lat: String(w.data.geo.lat),
          lng: String(w.data.geo.lng),
          radius_m: String(w.data.geo.radius_m)
        });
      }
    }).catch(() => {});
  }, []);
  const C = () => navigator.geolocation.getCurrentPosition(w => j(_ => ({
    ..._,
    lat: w.coords.latitude.toFixed(6),
    lng: w.coords.longitude.toFixed(6)
  })), () => toast.error("Could not read your location"), {
    enableHighAccuracy: true
  });
  const N = async () => {
    try {
      const w = await axios.put(`${API_BASE_URL}/api/attendance/geo`, {
        lat: Number(b.lat),
        lng: Number(b.lng),
        radius_m: Number(b.radius_m)
      }, Ts());
      y(w.data.geo);
      toast.success("School location saved");
    } catch (w) {
      toast.error(apiMessage(w, "Could not save"));
    }
  };
  return <div className="space-y-6">{admin && <section className={`${ye} p-5 space-y-3`}><h3 className="font-bold text-slate-900 dark:text-white">School location (teachers sign in within this radius)</h3><p className="text-sm text-slate-500">{g ? `Set: ${g.lat.toFixed(5)}, ${g.lng.toFixed(5)} · ${g.radius_m} m` : "Not set yet. Stand at the middle of the school compound and press “Use my location”."}</p><div className="grid sm:grid-cols-4 gap-3 items-end"><div><label className={Te}>Latitude</label><input className={xe} value={b.lat} onChange={w => j({
            ...b,
            lat: w.target.value
          })} /></div><div><label className={Te}>Longitude</label><input className={xe} value={b.lng} onChange={w => j({
            ...b,
            lng: w.target.value
          })} /></div><div><label className={Te}>Radius (m)</label><input className={xe} value={b.radius_m} onChange={w => j({
            ...b,
            radius_m: w.target.value
          })} /></div><div className="flex gap-2"><button onClick={C} className="px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium">Use my location</button><button onClick={N} className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-bold">Save</button></div></div></section>}<section className={`${ye} p-5 space-y-3`}><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-bold text-slate-900 dark:text-white">Teachers on site</h3><div className="flex gap-2"><input className={`${xe} !w-56`} placeholder="Search teacher" value={m} onChange={w => h(w.target.value)} /><input type="date" className={`${xe} !w-44`} value={n} onChange={w => r(w.target.value)} /></div></div>{o ? x.length === 0 ? <p className="text-sm text-slate-500">{m ? "No teacher matches your search." : "No teachers yet."}</p> : <><table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th className="py-2">Teacher</th><th>Signed in</th><th>Signed out</th><th>Status</th></tr></thead><tbody>{p.slice.map(w => <tr className="border-t border-slate-100 dark:border-slate-800" key={w.user_id}><td className="py-2 font-medium">{w.name}</td><td>{q0(w.in_at)}</td><td>{q0(w.out_at)}</td><td><span className={`text-xs font-bold px-2 py-1 rounded ${w.in_at ? w.out_at ? "bg-slate-100 text-slate-600" : "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{w.in_at ? w.out_at ? "Left" : "On site" : "Absent"}</span></td></tr>)}</tbody></table><Rt page={p.page} pageSize={p.pageSize} total={p.total} onPage={p.setPage} onPageSize={p.setPageSize} noun="teachers" /></> : <p className="text-sm text-slate-500">Loading...</p>}</section></div>;
};

export const K2Component = ({
  admin
}) => {
  const [n, r] = React.useState(null);
  const [o, c] = React.useState("");
  const m = React.useCallback(() => axios.get(`${API_BASE_URL}/api/attendance/devices`, Ts()).then(g => r(g.data.teachers)).catch(g => toast.error(apiMessage(g, "Could not load phones"))), []);
  React.useEffect(() => {
    m();
  }, [m]);
  const h = React.useMemo(() => (n || []).filter(g => g.name.toLowerCase().includes(o.trim().toLowerCase())), [n, o]);
  const x = js(h, [o]);
  const p = async g => {
    if (confirm(`Reset ${g.name}'s phone? They will register their next phone when they sign in.`)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/attendance/devices/${g.user_id}`, Ts());
        toast.success("Phone reset");
        m();
      } catch (y) {
        toast.error(apiMessage(y, "Could not reset"));
      }
    }
  };
  return <section className={`${ye} p-5 space-y-3`}><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold text-slate-900 dark:text-white">Teacher phones</h3><p className="text-sm text-slate-500">Each teacher can sign in only from the phone they first used. Reset it when they get a new phone.</p></div><input className={`${xe} !w-56`} placeholder="Search teacher" value={o} onChange={g => c(g.target.value)} /></div>{n ? h.length === 0 ? <p className="text-sm text-slate-500">No teacher matches.</p> : <><table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th className="py-2">Teacher</th><th>Phone</th><th>Registered</th><th /></tr></thead><tbody>{x.slice.map(g => <tr className="border-t border-slate-100 dark:border-slate-800" key={g.user_id}><td className="py-2 font-medium">{g.name}</td><td>{g.registered ? g.device_name || "Registered" : "—"}</td><td>{g.since ? new Date(g.since).toLocaleDateString("en-GB") : "—"}</td><td className="text-right">{admin && g.registered && <button onClick={() => p(g)} className="text-red-600 text-xs font-bold">Reset</button>}</td></tr>)}</tbody></table><Rt page={x.page} pageSize={x.pageSize} total={x.total} onPage={x.setPage} onPageSize={x.setPageSize} noun="teachers" /></> : <p className="text-sm text-slate-500">Loading...</p>}</section>;
};

export const C2 = ({
  opt,
  canEdit
}) => {
  const [value, o] = React.useState(opt.classes[0]?.id || "");
  const [c, m] = React.useState("");
  const [h, x] = React.useState(null);
  const [p, g] = React.useState(null);
  const y = opt.classes.find(w => w.id === value);
  const b = React.useMemo(() => opt.subjects.filter(w => opt.offered.some(_ => _.subject_id === w.id && _.class_level_id === value)), [opt, value]);
  const j = React.useCallback(() => {
    if (value) {
      x(null);
      axios.get(`${API_BASE_URL}/api/attendance/timetable`, {
        ...Ts(),
        params: {
          class_level_id: value,
          sub_class_level_id: c || undefined
        }
      }).then(w => x(w.data.slots)).catch(w => toast.error(apiMessage(w, "Could not load the timetable")));
    }
  }, [value, c]);
  React.useEffect(j, [j]);
  const C = async () => {
    if (!p) {
      return;
    }
    const w = {
      class_level_id: value,
      sub_class_level_id: c || null,
      weekday: Number(p.weekday),
      start_time: p.start,
      end_time: p.end,
      subject_id: p.subject
    };
    try {
      if (p.id) {
        await axios.put(`${API_BASE_URL}/api/attendance/timetable/${p.id}`, w, Ts());
      } else {
        await axios.post(`${API_BASE_URL}/api/attendance/timetable`, w, Ts());
      }
      g(null);
      j();
      toast.success("Lesson saved");
    } catch (_) {
      toast.error(apiMessage(_, "Could not save"));
    }
  };
  const N = async () => {
    if (!(!p?.id || !confirm("Delete this lesson and its attendance records?"))) {
      try {
        await axios.delete(`${API_BASE_URL}/api/attendance/timetable/${p.id}`, Ts());
        g(null);
        j();
      } catch (w) {
        toast.error(apiMessage(w, "Could not delete"));
      }
    }
  };
  return <div className="space-y-4"><div className="flex flex-wrap gap-3"><VeComponent className={`${xe} !w-44`} value={value} onChange={w => {
        o(w.target.value);
        m("");
      }}>{opt.classes.map(w => <option value={w.id} key={w.id}>{w.label}</option>)}</VeComponent>{y && y.streams.length > 0 && <VeComponent className={`${xe} !w-44`} value={c} onChange={w => m(w.target.value)}><option value="">Whole class</option>{y.streams.map(w => <option value={w.id} key={w.id}>{w.name}</option>)}</VeComponent>}{canEdit && <button onClick={() => g({
        id: "",
        weekday: "1",
        start: "08:00",
        end: "08:40",
        subject: b[0]?.id || ""
      })} className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-bold">Add lesson</button>}</div>{h ? <div className="grid md:grid-cols-3 xl:grid-cols-6 gap-3">{[1, 2, 3, 4, 5, 6].map(w => <div className={`${ye} p-3 space-y-2`} key={w}><h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">{H0[w]}</h4>{h.filter(_ => _.weekday === w).map(_ => <button disabled={!canEdit} onClick={() => g({
          id: _.id,
          weekday: String(_.weekday),
          start: _.start_time,
          end: _.end_time,
          subject: _.subject_id
        })} className="w-full text-left rounded-lg bg-blue-50 dark:bg-slate-800 p-2 hover:ring-2 ring-primary" key={_.id}><div className="text-xs text-slate-500">{_.start_time}–{_.end_time}{_.sub_class ? ` · ${_.sub_class}` : ""}</div><div className="font-semibold text-sm">{_.subject}</div><div className="text-xs text-slate-500">{_.teacher || "No teacher yet"}</div></button>)}{h.every(_ => _.weekday !== w) && <p className="text-xs text-slate-400">No lessons</p>}</div>)}</div> : <p className="text-sm text-slate-500">Loading...</p>}{p && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => g(null)}><div className={`${ye} p-6 w-full max-w-md space-y-3`} onClick={w => w.stopPropagation()}><h3 className="font-bold text-lg">{p.id ? "Edit lesson" : "New lesson"}</h3><div><label className={Te}>Day</label><VeComponent className={xe} value={p.weekday} onChange={w => g({
            ...p,
            weekday: w.target.value
          })}>{[1, 2, 3, 4, 5, 6, 7].map(w => <option value={w} key={w}>{H0[w]}</option>)}</VeComponent></div><div className="grid grid-cols-2 gap-3"><div><label className={Te}>Starts</label><input type="time" className={xe} value={p.start} onChange={w => g({
              ...p,
              start: w.target.value
            })} /></div><div><label className={Te}>Ends</label><input type="time" className={xe} value={p.end} onChange={w => g({
              ...p,
              end: w.target.value
            })} /></div></div><div><label className={Te}>Subject</label><VeComponent className={xe} value={p.subject} onChange={w => g({
            ...p,
            subject: w.target.value
          })}>{b.map(w => <option value={w.id} key={w.id}>{w.name}</option>)}</VeComponent></div><p className="text-xs text-slate-500">The teacher is whoever is allocated to this subject for the class.</p><div className="flex justify-between pt-2"><div>{p.id && <button onClick={N} className="text-red-600 text-sm font-semibold">Delete</button>}</div><div className="flex gap-2"><button onClick={() => g(null)} className="px-4 py-2 rounded-lg border text-sm">Cancel</button><button onClick={C} className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-bold">Save</button></div></div></div></div>}</div>;
};

export const E2 = ({
  opt
}) => {
  const [value, r] = React.useState(opt.classes[0]?.id || "");
  const [o, c] = React.useState("");
  const [m, h] = React.useState(im(new Date(Date.now() - 29 * 864e5)));
  const [x, p] = React.useState(im());
  const [g, y] = React.useState(null);
  const [b, j] = React.useState("");
  const C = React.useMemo(() => g ? [...g.students].filter(_ => `${_.name} ${_.admission_no}`.toLowerCase().includes(b.trim().toLowerCase())).sort((_, T) => (_.rate ?? 101) - (T.rate ?? 101)) : [], [g, b]);
  const N = js(C, [b, value, o, m, x]);
  const w = opt.classes.find(_ => _.id === value);
  React.useEffect(() => {
    if (value) {
      y(null);
      axios.get(`${API_BASE_URL}/api/attendance/report`, {
        ...Ts(),
        params: {
          class_level_id: value,
          sub_class_level_id: o || undefined,
          from: m,
          to: x
        }
      }).then(_ => y(_.data)).catch(_ => toast.error(apiMessage(_, "Could not load the report")));
    }
  }, [value, o, m, x]);
  return <div className="space-y-4"><div className="flex flex-wrap gap-3 items-center"><VeComponent className={`${xe} !w-44`} value={value} onChange={_ => {
        r(_.target.value);
        c("");
      }}>{opt.classes.map(_ => <option value={_.id} key={_.id}>{_.label}</option>)}</VeComponent>{w && w.streams.length > 0 && <VeComponent className={`${xe} !w-44`} value={o} onChange={_ => c(_.target.value)}><option value="">Whole class</option>{w.streams.map(_ => <option value={_.id} key={_.id}>{_.name}</option>)}</VeComponent>}<input className={`${xe} !w-56`} placeholder="Search student or adm. no" value={b} onChange={_ => j(_.target.value)} /><input type="date" className={`${xe} !w-44`} value={m} onChange={_ => h(_.target.value)} /><span className="text-slate-500">to</span><input type="date" className={`${xe} !w-44`} value={x} onChange={_ => p(_.target.value)} /></div><div className={`${ye} p-5`}>{g ? g.students.length === 0 ? <p className="text-sm text-slate-500">No students in this class.</p> : C.length === 0 ? <p className="text-sm text-slate-500">No student matches your search.</p> : <><table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th className="py-2">Student</th><th>Adm. no</th><th>Lessons</th><th>Absent</th><th>Late</th><th>Attendance</th></tr></thead><tbody>{N.slice.map(_ => <tr className="border-t border-slate-100 dark:border-slate-800" key={_.student_id}><td className="py-2 font-medium">{_.name}</td><td>{_.admission_no}</td><td>{_.total}</td><td>{_.ABSENT}</td><td>{_.LATE}</td><td><span className={`text-xs font-bold px-2 py-1 rounded ${_.rate === null ? "bg-slate-100 text-slate-600" : _.rate >= 90 ? "bg-green-100 text-green-700" : _.rate >= 75 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>{_.rate === null ? "—" : `${_.rate}%`}</span></td></tr>)}</tbody></table><Rt page={N.page} pageSize={N.pageSize} total={N.total} onPage={N.setPage} onPageSize={N.setPageSize} noun="students" /></> : <p className="text-sm text-slate-500">Loading...</p>}</div></div>;
};

export function AdminDashboardAttendancePage() {
  const a = usePermissions();
  const admin = a.isAdmin;
  const r = admin || a.can.dashboard_full;
  const canEdit = admin || a.can.edit_allocations;
  const [c, m] = React.useState(r ? "teachers" : "timetable");
  const [opt, x] = React.useState(null);
  React.useEffect(() => {
    axios.get(`${API_BASE_URL}/api/exam/options`, Ts()).then(g => x(g.data)).catch(() => {});
  }, []);
  const p = [...(r ? [["teachers", "Teachers"]] : []), ["timetable", "Timetable"], ["report", "Student reports"]];
  return <main className="flex-1 p-6 lg:p-10 mx-auto w-full overflow-y-auto space-y-6"><div><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Attendance</h2><p className="text-slate-500 text-sm mt-1">Teachers sign in at school from the mobile app. Each teacher marks students in their own lessons.</p></div><div className="flex gap-2">{p.map(([g, y]) => <button onClick={() => m(g)} className={`px-4 py-2 rounded-lg text-sm font-semibold ${c === g ? "bg-primary text-white" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"}`} key={g}>{y}</button>)}</div>{c === "teachers" ? <div className="space-y-6"><S2 admin={admin} /><K2Component admin={admin} /></div> : opt ? c === "timetable" ? <C2 opt={opt} canEdit={canEdit} /> : <E2 opt={opt} /> : <p className="text-sm text-slate-500">Loading...</p>}</main>;
}
