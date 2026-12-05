// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { API_BASE_URL, apiMessage, authHeaders, xe, ye } from "./AdminDashboardLayout";
import { Rt, js } from "./SystemAdminDashboardSchoolsPage";
import { VeComponent } from "./LandingPage";

export const yr = a => `${a.subject_id}|${a.class_level_id}|${a.sub_class_level_id || ""}`;

export const jk = a => ({
  subject_id: a.subject_id,
  class_level_id: a.class_level_id,
  sub_class_level_id: a.sub_class_level_id || undefined
});

export const Nk = () => {
  const [a, n] = React.useState(null);
  const [r, o] = React.useState("all");
  const [value, m] = React.useState("");
  const [h, x] = React.useState("");
  const [p, g] = React.useState("");
  const [y, b] = React.useState("");
  const [j, C] = React.useState(new Set());
  const [N, w] = React.useState("");
  const [_, T] = React.useState(false);
  const k = React.useCallback(async () => {
    try {
      const P = await axios.get(`${API_BASE_URL}/api/subject/allocations`, {
        headers: authHeaders()
      });
      n(P.data);
    } catch (P) {
      toast.error(apiMessage(P, "Could not load allocations"));
      n({
        teachers: [],
        classes: [],
        subjects: [],
        groups: [],
        summary: {
          groups: 0,
          allocated: 0,
          not_allocated: 0,
          subjects_offered: 0
        }
      });
    }
  }, []);
  React.useEffect(() => {
    k();
  }, [k]);
  const O = React.useMemo(() => {
    const P = y.trim().toLowerCase();
    return (a?.groups || []).filter(A => r === "no" && A.teacher_id || r === "yes" && !A.teacher_id || value && A.class_level_id !== value || h && A.subject_id !== h || (p === "none" ? A.teacher_id : p && A.teacher_id !== p) ? false : !P || `${A.subject} ${A.code} ${A.class_label} ${A.sub_class || ""} ${A.teacher || ""}`.toLowerCase().includes(P));
  }, [a, r, value, h, p, y]);
  const B = js(O, [r, value, h, p, y]);
  const S = async (P, A) => {
    if (P.length) {
      T(true);
      try {
        await axios.post(`${API_BASE_URL}/api/subject/allocations/set`, {
          groups: P.map(jk),
          teacher_id: A || null
        }, {
          headers: authHeaders()
        });
        toast.success(A ? `Teacher set for ${P.length} ${P.length === 1 ? "row" : "rows"}` : "Teacher removed");
        C(new Set());
        w("");
        await k();
      } catch (z) {
        toast.error(apiMessage(z, "Could not save"));
      } finally {
        T(false);
      }
    }
  };
  if (!a) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }
  if (a.summary.groups === 0) {
    return <p className={`${ye} p-8 text-center text-sm text-slate-500`}>No class takes any subject yet.{" "}<Link className="text-primary font-semibold" to="/admin-dashboard/subject-allocation/classes">Give subjects to your classes</Link>{" "}first.</p>;
  }
  const M = a.groups.filter(P => j.has(yr(P)));
  const V = B.slice.map(yr);
  const ee = V.length > 0 && V.every(P => j.has(P));
  const le = P => C(A => {
    const z = new Set(A);
    if (z.has(P)) {
      z.delete(P);
    } else {
      z.add(P);
    }
    return z;
  });
  const U = () => C(P => {
    const A = new Set(P);
    V.forEach(z => ee ? A.delete(z) : A.add(z));
    return A;
  });
  const X = (P, A, z) => <button type="button" onClick={() => o(P)} className={`px-4 py-1.5 text-sm font-medium rounded-full border ${r === P ? "bg-primary/10 border-primary text-primary" : "border-slate-200 text-slate-600"}`} key={P}>{A}{" "}<span className="opacity-70">({z})</span></button>;
  return <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-2">{X("all", "All", a.summary.groups)}{X("no", "Not allocated", a.summary.not_allocated)}{X("yes", "Allocated", a.summary.allocated)}</div><Link to="/admin-dashboard/subject-allocation/classes" className="text-sm text-primary font-semibold">Change which classes take which subjects</Link></div><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"><input className={xe} placeholder="Search" value={y} onChange={P => b(P.target.value)} /><VeComponent className={xe} value={value} onChange={P => m(P.target.value)}><option value="">All classes</option>{a.classes.map(P => <option value={P.id} key={P.id}>{P.label}</option>)}</VeComponent><VeComponent className={xe} value={h} onChange={P => x(P.target.value)}><option value="">All subjects</option>{a.subjects.map(P => <option value={P.id} key={P.id}>{P.name}</option>)}</VeComponent><VeComponent className={xe} value={p} onChange={P => g(P.target.value)}><option value="">All teachers</option><option value="none">No teacher</option>{a.teachers.map(P => <option value={P.id} key={P.id}>{P.name}</option>)}</VeComponent></div>{j.size > 0 && <div className="flex flex-wrap items-center gap-3 rounded-lg bg-primary/5 border border-primary/20 px-4 py-3 text-sm"><span className="font-semibold">{j.size}{" selected"}</span><VeComponent className={`${xe} max-w-xs`} value={N} onChange={P => w(P.target.value)}><option value="">Choose teacher</option>{a.teachers.map(P => <option value={P.id} key={P.id}>{P.name}</option>)}</VeComponent><button type="button" disabled={_ || !N} className="px-3 py-1.5 rounded-lg bg-primary text-white font-semibold disabled:opacity-50" onClick={() => S(M, N)}>Assign teacher</button><button type="button" disabled={_} className="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-50" onClick={() => S(M, "")}>Remove teacher</button><button type="button" className="ml-auto text-slate-500 hover:text-slate-800" onClick={() => C(new Set())}>Clear selection</button></div>}<div className={`${ye} overflow-x-auto`}><table className="w-full text-left"><thead><tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider"><th className="px-4 py-3 w-10"><input type="checkbox" aria-label="Select page" checked={ee} onChange={U} /></th><th className="px-4 py-3 font-semibold">Subject</th><th className="px-4 py-3 font-semibold">Class</th><th className="px-4 py-3 font-semibold">Teacher</th></tr></thead><tbody className="divide-y divide-slate-100 text-sm">{B.slice.map(P => <tr className="hover:bg-slate-50/50" key={yr(P)}><td className="px-4 py-2"><input type="checkbox" aria-label={`Select ${P.subject} ${P.class_label}`} checked={j.has(yr(P))} onChange={() => le(yr(P))} /></td><td className="px-4 py-2"><span className="font-semibold text-slate-900">{P.subject}</span>{P.code && <span className="ml-2 text-xs text-slate-400">{P.code}</span>}</td><td className="px-4 py-2 text-slate-600">{P.class_label}{P.sub_class ? ` · ${P.sub_class}` : ""}</td><td className="px-4 py-2"><VeComponent disabled={_} aria-label={`Teacher for ${P.subject} ${P.class_label}`} className={`${xe} max-w-[16rem] ${P.teacher_id ? "" : "border-amber-300 bg-amber-50"}`} value={P.teacher_id || ""} onChange={A => S([P], A.target.value)}><option value="">Not allocated</option>{a.teachers.map(A => <option value={A.id} key={A.id}>{A.name}</option>)}</VeComponent>{P.inherited && P.teacher_id && <span className="ml-2 text-xs text-slate-400">whole class</span>}</td></tr>)}{O.length === 0 && <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-500">{r === "no" ? "Every subject has a teacher." : "Nothing matches these filters."}</td></tr>}</tbody></table></div>{O.length > 0 && <Rt page={B.page} pageSize={B.pageSize} total={B.total} onPage={B.setPage} onPageSize={B.setPageSize} noun="rows" />}</div>;
};

export const AdminDashboardSubjectAllocationTeachersPage = () => <main className="flex-1 p-6 lg:p-10 mx-auto w-full overflow-y-auto space-y-6"><div><Link to="/admin-dashboard/subject-allocation" className="text-sm text-slate-500 hover:text-primary inline-flex items-center gap-1 mb-2"><span className="material-symbols-outlined text-base">arrow_back</span>Subjects</Link><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Allocate subjects to teachers</h2><p className="text-slate-500 text-sm mt-1">Choose the teacher for each subject a class takes. Filter to see what has no teacher yet.</p></div><Nk /></main>;
