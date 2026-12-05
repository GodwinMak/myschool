// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL, Te, apiMessage, authHeaders, usePermissions, xe, ye } from "./AdminDashboardLayout";
import { Rt, js } from "./SystemAdminDashboardSchoolsPage";
import { VeComponent } from "./LandingPage";

export const AdminDashboardClassesPage = () => {
  const a = useNavigate();
  const r = usePermissions().can.edit_classes;
  const [o, c] = React.useState(null);
  const [m, h] = React.useState("");
  const [x, p] = React.useState(null);
  const [g, y] = React.useState(false);
  const b = React.useCallback(async () => {
    try {
      const B = await axios.get(`${API_BASE_URL}/api/class-level/overview`, {
        headers: authHeaders()
      });
      c(B.data.classes);
      h("");
    } catch (B) {
      h(apiMessage(B, "Failed to load classes"));
      c([]);
    }
  }, []);
  React.useEffect(() => {
    b();
  }, [b]);
  const j = async B => {
    if (B.preventDefault(), !x) {
      return;
    }
    const S = Number(x.level_number);
    if (!Number.isInteger(S) || S < 1 || S > 12) {
      toast.error("Class number must be a whole number from 1 to 12");
      return;
    }
    y(true);
    try {
      if (x.id) {
        await axios.put(`${API_BASE_URL}/api/class-level/update/${x.id}`, {
          prefix: x.prefix,
          level_number: S
        }, {
          headers: authHeaders()
        });
        toast.success("Class updated");
      } else {
        await axios.post(`${API_BASE_URL}/api/class-level/create`, {
          prefix: x.prefix,
          level_number: S
        }, {
          headers: authHeaders()
        });
        toast.success("Class added");
      }
      p(null);
      await b();
    } catch (M) {
      toast.error(apiMessage(M, "Failed to save class"));
    } finally {
      y(false);
    }
  };
  const C = async B => {
    if (window.confirm(`Delete ${B.label}? This also removes its sub-classes.`)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/class-level/delete/${B.id}`, {
          headers: authHeaders()
        });
        toast.success("Class deleted");
        await b();
      } catch (S) {
        toast.error(apiMessage(S, "Failed to delete class"));
      }
    }
  };
  const N = B => a(`/admin-dashboard/class-level-details?id=${B.id}`);
  const w = o || [];
  const _ = js(w, [], 9);
  const T = w.reduce((B, S) => B + S.students.total, 0);
  const k = w.filter(B => B.mode === "SPLIT").length;
  const O = w.reduce((B, S) => B + S.unassigned, 0);
  return <div className="p-8 overflow-y-auto"><div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4"><div><h2 className="text-2xl font-bold text-slate-900 tracking-tight">Classes</h2><p className="text-slate-500 text-sm mt-1">A class can run on its own, or be split into sub-classes (A, B, East...). Choose what suits your school, class by class.</p></div>{r && <button type="button" className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm hover:opacity-90" onClick={() => p({
        prefix: "FORM",
        level_number: ""
      })}><span className="material-symbols-outlined text-lg">add</span>Add class</button>}</div>{m && <div className="mb-6 rounded-lg border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{m}</div>}<div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{[["Classes", w.length], ["Students", T], ["Split into sub-classes", k], ["Not placed in a sub-class", O]].map(([B, S]) => <div className={`${ye} p-5`} key={B}><p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">{B}</p><span className={`text-3xl font-bold ${B === "Not placed in a sub-class" && O > 0 ? "text-amber-600" : "text-slate-900"}`}>{o ? S : "--"}</span></div>)}</div>{o && w.length === 0 && !m && <div className={`${ye} p-10 text-center text-slate-500 text-sm`}>No classes yet. Add your first class to get started.</div>}<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">{_.slice.map(B => <div className={`${ye} flex flex-col overflow-hidden hover:border-primary/40 transition-colors`} key={B.id}><button type="button" className="p-6 text-left flex-1 flex flex-col items-stretch justify-start" onClick={() => N(B)}><div className="flex items-start justify-between mb-4"><h3 className="text-xl font-bold text-slate-900">{B.label}</h3><span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide ${B.mode === "SPLIT" ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-600"}`}>{B.mode === "SPLIT" ? `${B.sub_classes.length} sub-class${B.sub_classes.length === 1 ? "" : "es"}` : "Whole class"}</span></div><div className="flex items-center gap-6"><div><p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Students</p><p className="text-lg font-bold text-slate-900">{B.students.total}</p></div><div className="w-px h-8 bg-slate-100" /><div><p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Boys / Girls</p><p className="text-lg font-bold text-slate-900">{B.students.male}{" / "}{B.students.female}</p></div></div>{B.mode === "SPLIT" && <div className="mt-4 flex flex-wrap gap-2">{B.sub_classes.map(S => <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100 text-xs font-semibold text-slate-700" key={S.id}>{S.name}{" · "}{S.students.total}</span>)}</div>}{B.my_subjects && B.my_subjects.length > 0 && <div className="mt-4"><p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Subjects I teach here</p><div className="flex flex-wrap gap-2">{B.my_subjects.map((S, M) => <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-xs font-semibold text-primary" key={`${S.subject_id}${S.sub_class_level_id || ""}${M}`}>{S.name}</span>)}</div></div>}{B.unassigned > 0 && <p className="mt-4 text-xs font-semibold text-amber-700 bg-amber-50 rounded-lg px-3 py-2">{B.unassigned}{" student"}{B.unassigned === 1 ? " is" : "s are"}{" not in a sub-class yet"}</p>}</button><div className="px-4 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between"><button type="button" className="text-sm font-semibold text-primary hover:underline" onClick={() => N(B)}>{r ? B.mode === "SPLIT" ? "Manage sub-classes" : "Open / split" : "Open class"}</button>{r && <div className="flex gap-1"><button type="button" className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5" title="Edit" onClick={() => p({
              id: B.id,
              prefix: B.prefix,
              level_number: String(B.level_number)
            })}><span className="material-symbols-outlined text-lg">edit</span></button><button type="button" className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50" title="Delete" onClick={() => C(B)}><span className="material-symbols-outlined text-lg">delete</span></button></div>}</div></div>)}</div>{w.length > 0 && <div className={`${ye} mt-6`}><Rt page={_.page} pageSize={_.pageSize} total={_.total} onPage={_.setPage} onPageSize={_.setPageSize} sizes={[9, 18, 36]} noun="classes" /></div>}{x && <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={() => p(null)}><form className={`${ye} w-full max-w-md p-6 space-y-5`} onClick={B => B.stopPropagation()} onSubmit={j}><h3 className="text-lg font-bold text-slate-900">{x.id ? "Edit class" : "Add class"}</h3><div className="grid grid-cols-2 gap-4"><div className="space-y-1.5"><label className={Te}>Type</label><VeComponent className={xe} value={x.prefix} onChange={B => p({
              ...x,
              prefix: B.target.value
            })}><option value="GRADE">Grade (primary)</option><option value="FORM">Form (secondary)</option></VeComponent></div><div className="space-y-1.5"><label className={Te}>Number</label><input className={xe} type="number" min={1} max={12} required={true} autoFocus={true} value={x.level_number} onChange={B => p({
              ...x,
              level_number: B.target.value
            })} /></div></div><p className="text-xs text-slate-500">You can split the class into sub-classes afterwards, or leave it as a whole class.</p><div className="flex justify-end gap-3"><button type="button" className="px-4 py-2 text-sm font-medium text-slate-600" onClick={() => p(null)}>Cancel</button><button type="submit" disabled={g} className="px-6 py-2 text-sm font-semibold bg-primary text-white rounded-lg hover:opacity-90 disabled:opacity-60">{g ? "Saving..." : "Save"}</button></div></form></div>}</div>;
};
