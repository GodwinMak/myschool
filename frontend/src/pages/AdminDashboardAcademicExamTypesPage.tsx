// @ts-nocheck
import { Link } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL, apiMessage, authHeaders, xe, ye } from "./AdminDashboardLayout";

export const Hr = ({
  title,
  help,
  children,
  actions,
  backTo = "/admin-dashboard/academic",
  backLabel = "Academic"
}) => <main className="flex-1 p-6 lg:p-10 mx-auto w-full overflow-y-auto space-y-6"><div className="flex flex-wrap items-start justify-between gap-3 print:hidden"><div><Link to={backTo} className="text-sm text-slate-500 hover:text-primary inline-flex items-center gap-1 mb-2"><span className="material-symbols-outlined text-base">arrow_back</span>{backLabel}</Link><h2 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h2>{help && <p className="text-slate-500 text-sm mt-1">{help}</p>}</div>{actions}</div>{children}</main>;

export const AdminDashboardAcademicExamTypesPage = () => {
  const [a, n] = React.useState(null);
  const [r, o] = React.useState("");
  const [c, m] = React.useState(null);
  const [h, x] = React.useState(false);
  const p = React.useCallback(async () => {
    try {
      const b = await axios.get(`${API_BASE_URL}/api/exam/types`, {
        headers: authHeaders()
      });
      n(b.data.types);
    } catch (b) {
      toast.error(apiMessage(b, "Could not load exam types"));
      n([]);
    }
  }, []);
  React.useEffect(() => {
    p();
  }, [p]);
  const g = async (b, j) => {
    x(true);
    try {
      await b();
      toast.success(j);
      await p();
      return true;
    } catch (C) {
      toast.error(apiMessage(C, "Something went wrong"));
      return false;
    } finally {
      x(false);
    }
  };
  const y = async b => {
    b.preventDefault();
    if (await g(() => axios.post(`${API_BASE_URL}/api/exam/types`, {
      name: r
    }, {
      headers: authHeaders()
    }), "Exam type added")) {
      o("");
    }
  };
  return <Hr title="Exam types" help="Add the kinds of exam your school holds, for example Monthly Test, Mid-term Exam, End of Term Exam or Annual Exam. Each exam you create takes one of these types, and the term comes from the date you set."><form onSubmit={y} className={`${ye} p-5 flex flex-wrap items-end gap-3`}><div className="flex-1 min-w-[220px]"><label className="text-sm font-medium text-slate-700">New exam type</label><input className={xe} placeholder="e.g. Monthly Test, Mid-term Exam, End of Term Exam" maxLength={60} value={r} onChange={b => o(b.target.value)} /></div><button disabled={h || r.trim().length < 2} className="px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm disabled:opacity-60">Add</button></form><div className={`${ye} overflow-hidden`}>{a ? <ul className="divide-y divide-slate-100">{a.length === 0 && <li className="px-6 py-8 text-sm text-slate-500 text-center">No exam types yet. Add your first one above, then create exams in Exams and marks.</li>}{a.map(b => <li className="px-6 py-3 flex flex-wrap items-center justify-between gap-3" key={b.id}>{c?.id === b.id ? <form className="flex gap-2 flex-1" onSubmit={async j => {
            j.preventDefault();
            if (await g(() => axios.put(`${API_BASE_URL}/api/exam/types/${b.id}`, {
              name: c.name
            }, {
              headers: authHeaders()
            }), "Renamed")) {
              m(null);
            }
          }}><input autoFocus={true} className={`${xe} max-w-xs`} maxLength={60} value={c.name} onChange={j => m({
              id: b.id,
              name: j.target.value
            })} /><button disabled={h} className="px-3 py-2 text-sm font-semibold rounded-lg bg-primary text-white">Save</button><button type="button" className="px-3 py-2 text-sm text-slate-600" onClick={() => m(null)}>Cancel</button></form> : <><span className="flex items-center gap-3"><span className="font-semibold text-slate-900">{b.name}</span><span className="text-xs text-slate-400">{b.exams}{" exam"}{b.exams === 1 ? "" : "s"}</span></span><span className="flex gap-1"><button type="button" className="px-3 py-1.5 text-sm rounded-lg text-slate-600 hover:bg-slate-100" onClick={() => m({
                id: b.id,
                name: b.name
              })}>Rename</button><button type="button" disabled={h || b.exams > 0} title={b.exams > 0 ? "Used by exams" : "Remove"} className="px-3 py-1.5 text-sm rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-40" onClick={() => window.confirm(`Remove "${b.name}"?`) && g(() => axios.delete(`${API_BASE_URL}/api/exam/types/${b.id}`, {
                headers: authHeaders()
              }), "Removed")}>Remove</button></span></>}</li>)}</ul> : <p className="p-6 text-sm text-slate-500">Loading...</p>}</div></Hr>;
};
