// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { API_BASE_URL, apiMessage, authHeaders, xe, ye } from "./AdminDashboardLayout";

export const Q0 = [["PRIMARY", "Primary"], ["O-Level", "O-Level"], ["A-Level", "A-Level"]];

export const So = (a, n, r, o) => {
  const c = a.filter(m => m.subject_id === n && m.class_level_id === r);
  return c.length ? c.some(m => !m.sub_class_level_id) ? {
    mode: "WHOLE",
    subs: o.streams.map(m => m.id)
  } : {
    mode: "SUBS",
    subs: c.map(m => m.sub_class_level_id)
  } : {
    mode: "NONE",
    subs: []
  };
};

export const _k = () => {
  const [a, n] = React.useState(null);
  const [r, o] = React.useState("");
  const [c, m] = React.useState("");
  const [h, x] = React.useState(false);
  const p = React.useCallback(async () => {
    try {
      const T = await axios.get(`${API_BASE_URL}/api/subject/class-subjects`, {
        headers: authHeaders()
      });
      n(T.data);
    } catch (T) {
      toast.error(apiMessage(T, "Could not load classes and subjects"));
      n({
        subjects: [],
        classes: [],
        offerings: []
      });
    }
  }, []);
  React.useEffect(() => {
    p();
  }, [p]);
  const g = React.useMemo(() => Q0.filter(([T]) => a?.classes.some(k => k.school_level === T)), [a]);
  React.useEffect(() => {
    if (!r && g.length) {
      o(g[0][0]);
    }
  }, [g, r]);
  const y = async (T, k) => {
    if (k.length) {
      x(true);
      try {
        const O = B => axios.put(`${API_BASE_URL}/api/subject/class-subjects`, {
          class_level_id: T.id,
          items: k,
          force: B
        }, {
          headers: authHeaders()
        });
        try {
          await O(false);
        } catch (B) {
          if (B?.response?.data?.code !== "HAS_TEACHER") {
            throw B;
          }
          const S = B.response.data.affected.map(M => `${M.subject}${M.sub_class ? " " + M.sub_class : ""}: ${M.teacher}`).join(`
`);
          if (!window.confirm(`These subjects already have a teacher and will lose them:

${S}

Continue?`)) {
            return;
          }
          await O(true);
        }
        await p();
      } catch (O) {
        toast.error(apiMessage(O, "Could not save"));
      } finally {
        x(false);
      }
    }
  };
  if (!a) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }
  if (!a.classes.length) {
    return <p className={`${ye} p-8 text-center text-sm text-slate-500`}>No classes yet.{" "}<Link className="text-primary font-semibold" to="/admin-dashboard/classes">Create your classes</Link>{" "}first.</p>;
  }
  const b = a.classes.filter(T => T.school_level === r);
  const j = a.subjects.filter(T => T.school_level === r && (!c.trim() || `${T.name} ${T.code}`.toLowerCase().includes(c.trim().toLowerCase())));
  const C = a.subjects.filter(T => T.school_level === r);
  const N = (T, k = false) => `px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors disabled:opacity-50 ${T ? "bg-primary text-white border-primary" : k ? "bg-primary/10 text-primary border-primary/30" : "bg-white text-slate-500 border-slate-200 hover:border-primary/50"}`;
  const w = (T, k) => {
    const O = So(a.offerings, k, T.id, T);
    y(T, [{
      subject_id: k,
      mode: O.mode === "WHOLE" ? "NONE" : "WHOLE"
    }]);
  };
  const _ = (T, k, O) => {
    const B = So(a.offerings, k, T.id, T);
    const S = B.subs.includes(O) ? B.subs.filter(M => M !== O) : [...B.subs, O];
    y(T, [{
      subject_id: k,
      mode: "SUBS",
      sub_class_level_ids: S
    }]);
  };
  return <div className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex gap-2">{g.map(([T, k]) => <button type="button" onClick={() => o(T)} className={`px-4 py-1.5 text-sm font-medium rounded-full border ${r === T ? "bg-primary/10 border-primary text-primary" : "border-slate-200 text-slate-600"}`} key={T}>{k}</button>)}</div><input className={`${xe} max-w-xs`} placeholder="Search subjects" value={c} onChange={T => m(T.target.value)} /></div>{C.length === 0 ? <p className={`${ye} p-8 text-center text-sm text-slate-500`}>{"No "}{Q0.find(([T]) => T === r)?.[1]}{" subjects yet."}{" "}<Link className="text-primary font-semibold" to="/admin-dashboard/subject-allocation/manage">Add subjects</Link>{" "}first.</p> : b.map(T => {
      const k = C.filter(O => So(a.offerings, O.id, T.id, T).mode !== "NONE").length;
      return <section className={`${ye} overflow-hidden`} key={T.id}><div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-lg font-bold text-slate-900">{T.label}</h3><p className="text-xs text-slate-500">{k}{" of "}{C.length}{" subjects"}{T.streams.length ? ` · ${T.streams.length} sub-classes` : ""}</p></div><div className="flex gap-2 text-sm"><button type="button" disabled={h} className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary font-semibold hover:bg-primary/20 disabled:opacity-50" onClick={() => y(T, C.map(O => ({
              subject_id: O.id,
              mode: "WHOLE"
            })))}>Give all subjects</button><button type="button" disabled={h || k === 0} className="px-3 py-1.5 rounded-lg text-slate-600 font-medium hover:bg-slate-100 disabled:opacity-50" onClick={() => y(T, C.map(O => ({
              subject_id: O.id,
              mode: "NONE"
            })))}>Clear</button></div></div><ul className="divide-y divide-slate-50">{j.map(O => {
            const B = So(a.offerings, O.id, T.id, T);
            return <li className="px-6 py-3 flex flex-wrap items-center justify-between gap-3" key={O.id}><span className="text-sm"><span className={B.mode === "NONE" ? "text-slate-500" : "font-semibold text-slate-900"}>{O.name}</span>{O.code && <span className="ml-2 text-xs text-slate-400">{O.code}</span>}</span><span className="flex flex-wrap items-center gap-1.5">{T.streams.length === 0 ? <button type="button" disabled={h} className={N(B.mode === "WHOLE")} onClick={() => w(T, O.id)}>{B.mode === "WHOLE" ? "Taken" : "Not taken"}</button> : <><button type="button" disabled={h} className={N(B.mode === "WHOLE")} onClick={() => w(T, O.id)}>Whole class</button>{T.streams.map(S => <button type="button" disabled={h} className={N(B.subs.includes(S.id), B.mode === "WHOLE")} onClick={() => _(T, O.id, S.id)} key={S.id}>{S.name}</button>)}</>}</span></li>;
          })}{j.length === 0 && <li className="px-6 py-6 text-sm text-slate-500 text-center">No subject matches.</li>}</ul></section>;
    })}</div>;
};

export const AdminDashboardSubjectAllocationClassesPage = () => <main className="flex-1 p-6 lg:p-10 mx-auto w-full overflow-y-auto space-y-6"><div><Link to="/admin-dashboard/subject-allocation" className="text-sm text-slate-500 hover:text-primary inline-flex items-center gap-1 mb-2"><span className="material-symbols-outlined text-base">arrow_back</span>Subjects</Link><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Allocate subjects to classes</h2><p className="text-slate-500 text-sm mt-1">Choose which subjects each class takes: the whole class, or only some sub-classes. Not every class takes every subject.</p></div><_k /><p className="text-sm text-slate-500">Next:{" "}<Link className="text-primary font-semibold" to="/admin-dashboard/subject-allocation/teachers">allocate teachers to these subjects</Link></p></main>;
