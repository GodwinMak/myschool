// @ts-nocheck
import * as React from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { ToastContainer } from "react-toastify";
import { Em, NbComponent, Rt, js } from "./SystemAdminDashboardSchoolsPage";
import { VeComponent } from "./LandingPage";

export const Tu = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const uo = [{
  value: "NEW",
  label: "New",
  badge: "bg-blue-50 text-blue-700 border-blue-200"
}, {
  value: "CONTACTED",
  label: "Contacted",
  badge: "bg-amber-50 text-amber-700 border-amber-200"
}, {
  value: "DEMO_DONE",
  label: "Demo done",
  badge: "bg-emerald-50 text-emerald-700 border-emerald-200"
}, {
  value: "CLOSED",
  label: "Closed",
  badge: "bg-slate-100 text-slate-600 border-slate-200"
}];

export const Au = () => {
  const a = localStorage.getItem("token");
  return {
    Authorization: a ? `Bearer ${a}` : ""
  };
};

export const SystemAdminDashboardDemoRequestsPage = () => {
  const [a, n] = React.useState([]);
  const [r, o] = React.useState(true);
  const [c, m] = React.useState("");
  const [h, x] = React.useState("ALL");
  const [p, g] = React.useState("");
  const [y, b] = React.useState(null);
  const [j, C] = React.useState(null);
  const [N, w] = React.useState(null);
  const [_, T] = React.useState("");
  const k = async (U, X, P) => {
    if (await Em(X)) {
      T(U);
      toast.success(`${P} copied`, {
        autoClose: 1500
      });
      setTimeout(() => T(A => A === U ? "" : A), 1500);
    } else {
      toast.error("Could not copy. Select the text and copy it manually.");
    }
  };
  const onCreated = React.useCallback(async () => {
    m("");
    try {
      const U = await axios.get(`${Tu}/api/system-admin/platform/demo-requests`, {
        headers: Au()
      });
      n(U.data.requests || []);
    } catch {
      m("Could not load demo requests.");
    } finally {
      o(false);
    }
  }, []);
  React.useEffect(() => {
    onCreated();
  }, [onCreated]);
  const B = React.useMemo(() => {
    const U = {
      ALL: a.length
    };
    uo.forEach(X => U[X.value] = a.filter(P => P.status === X.value).length);
    return U;
  }, [a]);
  const S = React.useMemo(() => {
    const U = p.trim().toLowerCase();
    return a.filter(X => (h === "ALL" || X.status === h) && (!U || [X.name, X.school_name, X.email, X.phone, X.region || ""].some(P => P.toLowerCase().includes(U))));
  }, [a, h, p]);
  const M = js(S, [h, p]);
  const V = async (U, X) => {
    if (X !== U.status) {
      C(U.id);
      try {
        await axios.patch(`${Tu}/api/system-admin/platform/demo-requests/${U.id}`, {
          status: X
        }, {
          headers: Au()
        });
        n(P => P.map(A => A.id === U.id ? {
          ...A,
          status: X
        } : A));
      } catch {
        toast.error("Could not update the status.");
      } finally {
        C(null);
      }
    }
  };
  const ee = async U => {
    if (window.confirm(`Delete the demo request from ${U.school_name}?${U.school_id ? " The school already created from it is not deleted." : ""} This cannot be undone.`)) {
      C(U.id);
      try {
        await axios.delete(`${Tu}/api/system-admin/platform/demo-requests/${U.id}`, {
          headers: Au()
        });
        n(X => X.filter(P => P.id !== U.id));
        toast.success("Demo request deleted");
      } catch {
        toast.error("Could not delete the demo request.");
      } finally {
        C(null);
      }
    }
  };
  const le = U => new Date(U).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
  return <div className="p-4 sm:p-8"><ToastContainer position="top-right" autoClose={3e3} /><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900">Demo requests</h1><p className="text-sm text-slate-500">Schools that asked for a demo from the website.</p></div><button onClick={onCreated} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><span className="material-symbols-outlined text-[18px]">refresh</span>Refresh</button></div><div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div className="flex flex-wrap gap-2">{[{
          value: "ALL",
          label: "All"
        }, ...uo].map(U => <button onClick={() => x(U.value)} className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${h === U.value ? "border-primary bg-primary text-white" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`} key={U.value}>{U.label}{" "}<span className={h === U.value ? "text-white/80" : "text-slate-400"}>{B[U.value] ?? 0}</span></button>)}</div><input value={p} onChange={U => g(U.target.value)} placeholder="Search school, name, phone, email…" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 lg:w-80" /></div><div className="overflow-hidden rounded-xl border border-slate-200 bg-white">{r ? <p className="p-8 text-center text-sm text-slate-500">Loading…</p> : c ? <p className="p-8 text-center text-sm text-red-600">{c}</p> : S.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">{a.length === 0 ? "No demo requests yet. They appear here when someone fills in the form on the website." : "Nothing matches."}</p> : <ul className="divide-y divide-slate-100">{M.slice.map(U => {
          const X = uo.find(A => A.value === U.status);
          const P = y === U.id;
          return <li className="p-4 sm:px-6" key={U.id}><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-slate-900">{U.school_name}</p><span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${X.badge}`}>{X.label}</span></div><p className="mt-0.5 text-sm text-slate-600">{U.name}{U.role ? ` · ${U.role}` : ""}</p><p className="mt-1 text-xs text-slate-500">{[U.region, U.student_count ? `${U.student_count} students` : null, le(U.createdAt)].filter(Boolean).join(" · ")}</p></div><div className="flex w-full flex-wrap items-center gap-2 xl:w-auto"><div className="flex overflow-hidden rounded-lg border border-slate-200"><a href={`tel:${U.phone.replace(/\s/g, "")}`} className="flex items-center gap-1 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50" title="Call"><span className="material-symbols-outlined text-[16px]">call</span>{U.phone}</a><button type="button" onClick={() => k(`p${U.id}`, U.phone, "Phone number")} title="Copy phone number" aria-label={`Copy phone number for ${U.school_name}`} className="border-l border-slate-200 px-2 text-slate-500 hover:bg-slate-50 hover:text-primary"><span className="material-symbols-outlined text-[16px]">{_ === `p${U.id}` ? "check" : "content_copy"}</span></button></div><div className="flex overflow-hidden rounded-lg border border-slate-200"><a href={`mailto:${U.email}`} className="flex items-center gap-1 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50" title="Send email"><span className="material-symbols-outlined text-[16px]">mail</span>{U.email}</a><button type="button" onClick={() => k(`e${U.id}`, U.email, "Email")} title="Copy email" aria-label={`Copy email for ${U.school_name}`} className="border-l border-slate-200 px-2 text-slate-500 hover:bg-slate-50 hover:text-primary"><span className="material-symbols-outlined text-[16px]">{_ === `e${U.id}` ? "check" : "content_copy"}</span></button></div><VeComponent value={U.status} disabled={j === U.id} onChange={A => V(U, A.target.value)} aria-label={`Status for ${U.school_name}`} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm disabled:opacity-60">{uo.map(A => <option value={A.value} key={A.value}>{A.label}</option>)}</VeComponent>{U.school_id ? <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700"><span className="material-symbols-outlined text-[16px]">check_circle</span>School created</span> : <button type="button" onClick={() => w({
                  school_name: U.school_name,
                  admin_email: U.email,
                  admin_name: U.name,
                  demo_request_id: U.id
                })} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary/90"><span className="material-symbols-outlined text-[16px]">add_business</span>Create school</button>}<button type="button" onClick={() => ee(U)} disabled={j === U.id} title="Delete this request" aria-label={`Delete demo request from ${U.school_name}`} className="flex items-center rounded-lg border border-red-200 px-2.5 py-1.5 text-red-600 hover:bg-red-50 disabled:opacity-60"><span className="material-symbols-outlined text-[18px]">delete</span></button></div></div>{U.message && <div className="mt-3"><button onClick={() => b(P ? null : U.id)} className="text-sm font-medium text-primary hover:underline">{P ? "Hide message" : "Show message"}</button>{P && <p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{U.message}</p>}</div>}</li>;
        })}</ul>}{!r && !c && S.length > 0 && <Rt page={M.page} pageSize={M.pageSize} total={M.total} onPage={M.setPage} onPageSize={M.setPageSize} noun="requests" />}</div><NbComponent open={!!N} prefill={N || undefined} onClose={() => w(null)} onCreated={onCreated} /></div>;
};
