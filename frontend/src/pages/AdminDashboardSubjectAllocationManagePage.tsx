// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { API_BASE_URL, Te, apiMessage, authHeaders, xe, ye } from "./AdminDashboardLayout";
import { Rt, js } from "./SystemAdminDashboardSchoolsPage";

export const YkComponent = () => {
  const [a, n] = React.useState(null);
  const [r, o] = React.useState("");
  const [c, m] = React.useState("NECTA");
  const [h, x] = React.useState([]);
  const [p, g] = React.useState("");
  const [y, b] = React.useState("");
  const [j, C] = React.useState("");
  const [N, w] = React.useState(null);
  const [_, T] = React.useState(false);
  const k = React.useCallback(async () => {
    try {
      const z = await axios.get(`${API_BASE_URL}/api/subject/overview`, {
        headers: authHeaders()
      });
      n(z.data.levels);
      o(R => R || z.data.levels[0]?.school_level || "");
    } catch (z) {
      toast.error(apiMessage(z, "Could not load subjects"));
      n([]);
    }
  }, []);
  React.useEffect(() => {
    k();
  }, [k]);
  const O = a?.find(z => z.school_level === r);
  React.useEffect(() => {
    if (O) {
      m(O.grading === "CUSTOM" ? "CUSTOM" : "NECTA");
    }
    x([]);
    g("");
    w(null);
  }, [r, O?.grading]);
  const B = React.useMemo(() => {
    const z = p.trim().toLowerCase();
    return (O?.necta.subjects || []).filter(R => !z || `${R.code} ${R.name}`.toLowerCase().includes(z));
  }, [O, p]);
  const S = React.useMemo(() => O?.subjects || [], [O]);
  const M = js(S, [r], 12);
  const V = async (z, R) => {
    T(true);
    try {
      const $ = await z();
      if (R || $?.data?.message) {
        toast.success(R || $.data.message);
      }
      await k();
      return true;
    } catch ($) {
      toast.error(apiMessage($, "Something went wrong"));
      return false;
    } finally {
      T(false);
    }
  };
  const ee = z => V(() => axios.post(`${API_BASE_URL}/api/subject/necta`, {
    school_level: r,
    ...z
  }, {
    headers: authHeaders()
  })).then(R => R && x([]));
  const le = async () => {
    if (await V(() => axios.post(`${API_BASE_URL}/api/subject`, {
      school_level: r,
      subject_name: y,
      subject_code: j
    }, {
      headers: authHeaders()
    }), "Subject added")) {
      b("");
      C("");
    }
  };
  const U = async () => {
    if (!N) {
      return;
    }
    if (await V(() => axios.put(`${API_BASE_URL}/api/subject/${N.id}`, {
      subject_name: N.name,
      subject_code: N.code
    }, {
      headers: authHeaders()
    }), "Subject updated")) {
      w(null);
    }
  };
  const X = z => {
    if (window.confirm(`Remove ${z.name}?`)) {
      V(() => axios.delete(`${API_BASE_URL}/api/subject/${z.id}`, {
        headers: authHeaders()
      }), "Subject removed");
    }
  };
  if (a === null) {
    return <p className="text-sm text-slate-500">Loading subjects...</p>;
  }
  if (!a.length || !O) {
    return <p className="text-sm text-slate-500">Your school has no level set up yet.</p>;
  }
  const P = O.necta.subjects.filter(z => !z.added);
  const A = (z, R) => <button type="button" onClick={() => m(z)} className={`px-4 py-2 text-sm font-semibold rounded-lg ${c === z ? "bg-primary text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{R}</button>;
  return <div className="space-y-5">{a.length > 1 && <div className="flex gap-2">{a.map(z => <button type="button" onClick={() => o(z.school_level)} className={`px-4 py-1.5 text-sm font-medium rounded-full border ${r === z.school_level ? "bg-primary/10 border-primary text-primary" : "border-slate-200 text-slate-600"}`} key={z.school_level}>{z.label}</button>)}</div>}{O.grading === "NECTA" && <p className="text-sm bg-emerald-50 text-emerald-800 rounded-lg px-4 py-3">{"Your "}{O.label}{" grading follows NECTA ("}{O.necta.title}). Use the NECTA subject list so subjects and codes match the ministry format. You can still add your own subjects.</p>}<div className="flex flex-wrap gap-2">{A("NECTA", `NECTA subjects (${O.necta.exam})`)}{A("CUSTOM", "Custom subject")}</div>{c === "NECTA" ? <div className="space-y-3"><div className="flex flex-wrap items-center gap-3"><input className={`${xe} max-w-xs`} placeholder="Search NECTA subjects" value={p} onChange={z => g(z.target.value)} /><button type="button" disabled={_ || !P.length} onClick={() => ee({
          all: true
        })} className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-50">{"Add all "}{O.necta.exam}{" subjects"}</button><button type="button" disabled={_ || !h.length} onClick={() => ee({
          codes: h
        })} className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary text-white disabled:opacity-50">Add selected ({h.length})</button></div><ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto">{B.map(z => <li key={z.code}><label className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${z.added ? "bg-slate-50 border-slate-100 text-slate-400" : "border-slate-200 cursor-pointer hover:border-primary/50"}`}><input type="checkbox" disabled={z.added} checked={z.added || h.includes(z.code)} onChange={R => x($ => R.target.checked ? [...$, z.code] : $.filter(q => q !== z.code))} /><span className="font-mono text-xs text-slate-400">{z.code}</span><span className="truncate">{z.name}</span></label></li>)}</ul></div> : <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end max-w-3xl"><div className="space-y-1.5 sm:col-span-1"><label className={Te}>Subject name</label><input className={xe} maxLength={100} placeholder="e.g. Entrepreneurship" value={y} onChange={z => b(z.target.value)} /></div><div className="space-y-1.5"><label className={Te}>Code (optional)</label><input className={xe} maxLength={20} placeholder="e.g. ENT" value={j} onChange={z => C(z.target.value.toUpperCase())} /></div><button type="button" disabled={_ || y.trim().length < 2} onClick={le} className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-primary text-white disabled:opacity-50">Add subject</button></div>}<div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-100 dark:border-slate-800"><h4 className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider">{O.label}{" subjects ("}{O.subjects.length})</h4>{O.subjects.length === 0 ? <p className="text-sm text-slate-500">No subjects yet. Add NECTA subjects or your own above.</p> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">{M.slice.map(z => <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm" key={z.id}>{N?.id === z.id ? <div className="space-y-2"><input className={xe} maxLength={100} value={N.name} onChange={R => w({
              ...N,
              name: R.target.value
            })} /><input className={xe} maxLength={20} placeholder="Code" value={N.code} onChange={R => w({
              ...N,
              code: R.target.value.toUpperCase()
            })} /><div className="flex justify-end gap-2 text-sm"><button type="button" className="text-slate-500" onClick={() => w(null)}>Cancel</button><button type="button" disabled={_} className="font-semibold text-primary" onClick={U}>Save</button></div></div> : <div className="flex items-start justify-between gap-2"><div className="min-w-0"><span className="block font-medium text-slate-800 dark:text-slate-200 truncate">{z.name}</span><span className="text-xs text-slate-400">{z.code || "No code"}{" · "}{z.source === "NECTA" ? "NECTA" : "Custom"}</span></div><div className="flex shrink-0">{z.source === "CUSTOM" && <button type="button" title="Edit" className="p-1 text-slate-400 hover:text-primary" onClick={() => w({
                id: z.id,
                name: z.name,
                code: z.code
              })}><span className="material-symbols-outlined text-lg">edit</span></button>}<button type="button" title="Remove" className="p-1 text-slate-400 hover:text-red-600" onClick={() => X(z)}><span className="material-symbols-outlined text-lg">close</span></button></div></div>}</div>)}</div>}{O.subjects.length > 0 && <div className="-mx-4 -mb-4 mt-4"><Rt page={M.page} pageSize={M.pageSize} total={M.total} onPage={M.setPage} onPageSize={M.setPageSize} sizes={[12, 24, 48]} noun="subjects" /></div>}</div></div>;
};

export const AdminDashboardSubjectAllocationManagePage = () => <main className="flex-1 p-6 lg:p-10 mx-auto w-full overflow-y-auto space-y-6"><div><Link to="/admin-dashboard/subject-allocation" className="text-sm text-slate-500 hover:text-primary inline-flex items-center gap-1 mb-2"><span className="material-symbols-outlined text-base">arrow_back</span>Subjects</Link><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Manage subjects</h2><p className="text-slate-500 text-sm mt-1">Pick NECTA subjects (PSLE, CSEE, ACSEE) or add your own for each level.</p></div><section className={`${ye} p-6`}><YkComponent /></section><p className="text-sm text-slate-500">Next:{" "}<Link className="text-primary font-semibold" to="/admin-dashboard/subject-allocation/classes">give these subjects to classes</Link></p></main>;
