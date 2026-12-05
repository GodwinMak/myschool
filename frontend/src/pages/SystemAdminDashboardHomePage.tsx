// @ts-nocheck
import { Link } from "react-router-dom";
import * as React from "react";
import axios from "axios";

export const k_ = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const Eu = a => a ? new Date(a).toLocaleDateString("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric"
}) : "--";

export const C_ = {
  DEMO: "bg-amber-100 text-amber-700",
  ACTIVE: "bg-emerald-100 text-emerald-700",
  INACTIVE: "bg-red-100 text-red-700"
};

export const E_ = ({
  status
}) => <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${C_[status] || "bg-slate-100 text-slate-700"}`}>{status.charAt(0) + status.slice(1).toLowerCase()}</span>;

export const Nr = "bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800";

export const RlComponent = ({
  label,
  value,
  icon,
  hint,
  to: c
}) => {
  const m = <div className={`${Nr} p-6 flex flex-col gap-2 h-full ${c ? "hover:border-primary/50 transition-colors" : ""}`}><div className="flex justify-between items-start"><span className="text-slate-500 text-sm font-medium">{label}</span><span className="material-symbols-outlined text-primary bg-primary/10 p-1.5 rounded-lg">{icon}</span></div><p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>{hint && <p className="text-xs text-slate-500">{hint}</p>}</div>;
  return c ? <Link to={c}>{m}</Link> : m;
};

export const SystemAdminDashboardHomePage = () => {
  const [a, n] = React.useState(null);
  const [r, o] = React.useState(true);
  const [c, m] = React.useState("");
  React.useEffect(() => {
    (async () => {
      try {
        const b = localStorage.getItem("token");
        const j = await axios.get(`${k_}/api/system-admin/platform/stats`, {
          headers: {
            Authorization: b ? `Bearer ${b}` : ""
          }
        });
        n(j.data);
      } catch (b) {
        m(b?.response?.data?.message || "Failed to load dashboard data");
      } finally {
        o(false);
      }
    })();
  }, []);
  const h = y => r || !a ? "--" : (y ?? 0).toLocaleString();
  const x = y => a?.users.by_role?.[y]?.total ?? 0;
  const p = x("ADMIN");
  const g = Math.max(1, ...(a?.top_schools || []).map(y => y.users));
  return <div className="flex-1 overflow-y-auto p-8 bg-background-light dark:bg-background-dark"><div className="mx-auto space-y-8"><div><h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Dashboard Overview</h2><p className="text-slate-500 text-sm mt-1">Live view of the schools, school admins and demo requests on MYSCHOOL.</p></div>{c && <div className="rounded-lg border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{c}</div>}<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"><RlComponent label="Total Schools" value={h(a?.schools.total)} icon="domain" to="/system-admin-dashboard/schools" hint={a ? `${a.schools.active} active · ${a.schools.demo} demo · ${a.schools.inactive} inactive` : undefined} /><RlComponent label="School Admins" value={h(p)} icon="admin_panel_settings" to="/system-admin-dashboard/users" hint={a ? `${a.users.by_role?.ADMIN?.active ?? 0} active` : undefined} /><RlComponent label="New Demo Requests" value={h(a?.demo_requests.new)} icon="event_available" to="/system-admin-dashboard/demo-requests" hint={a ? `${a.demo_requests.total} in total` : undefined} /><RlComponent label="Setup Pending" value={h(a?.schools.setup_pending)} icon="pending_actions" hint="Schools whose admin has not finished setup" /></div><div className="grid grid-cols-1 md:grid-cols-3 gap-6"><RlComponent label="Teachers" value={h(x("TEACHER"))} icon="school" hint="Across all schools" /><RlComponent label="Students" value={h(x("STUDENT"))} icon="groups" hint="Across all schools" /><RlComponent label="Parents" value={h(x("PARENT"))} icon="family_restroom" hint="Across all schools" /></div><div className="grid grid-cols-1 xl:grid-cols-2 gap-6"><section className={`${Nr} overflow-hidden`}><div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between"><h3 className="font-bold text-slate-900 dark:text-white">Newest schools</h3><Link to="/system-admin-dashboard/schools" className="text-sm text-primary font-medium">View all</Link></div><ul className="divide-y divide-slate-100 dark:divide-slate-800">{(a?.recent_schools || []).map(y => <li className="px-6 py-3 flex items-center justify-between gap-4" key={y.id}><div className="min-w-0"><p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{y.school_name}</p><p className="text-xs text-slate-500">{y.region || "Region not set"}{" · "}{y.setup_completed ? "Set up" : "Awaiting setup"}{" · "}{Eu(y.createdAt)}</p></div><E_ status={y.status} /></li>)}{!r && !a?.recent_schools?.length && <li className="px-6 py-6 text-sm text-slate-500">No schools yet.</li>}</ul></section><section className={`${Nr} overflow-hidden`}><div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between"><h3 className="font-bold text-slate-900 dark:text-white">Latest demo requests</h3><Link to="/system-admin-dashboard/demo-requests" className="text-sm text-primary font-medium">View all</Link></div><ul className="divide-y divide-slate-100 dark:divide-slate-800">{(a?.recent_demo_requests || []).map(y => <li className="px-6 py-3 flex items-center justify-between gap-4" key={y.id}><div className="min-w-0"><p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{y.school_name || y.name}</p><p className="text-xs text-slate-500">{y.name}{y.phone ? ` · ${y.phone}` : ""}{" · "}{Eu(y.createdAt)}</p></div><span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">{y.status.replace("_", " ")}</span></li>)}{!r && !a?.recent_demo_requests?.length && <li className="px-6 py-6 text-sm text-slate-500">No demo requests yet.</li>}</ul></section><section className={`${Nr} overflow-hidden`}><div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between"><h3 className="font-bold text-slate-900 dark:text-white">Newest school admins</h3><Link to="/system-admin-dashboard/users" className="text-sm text-primary font-medium">View all</Link></div><ul className="divide-y divide-slate-100 dark:divide-slate-800">{(a?.recent_admins || []).map(y => <li className="px-6 py-3 flex items-center justify-between gap-4" key={y.id}><div className="min-w-0"><p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{[y.first_name, y.last_name].filter(Boolean).join(" ") || y.email}</p><p className="text-xs text-slate-500 truncate">{y.email}{" · "}{y.school_name || "No school"}</p></div><span className="text-xs text-slate-500 whitespace-nowrap">{y.must_change_password ? "Not signed in yet" : Eu(y.createdAt)}</span></li>)}{!r && !a?.recent_admins?.length && <li className="px-6 py-6 text-sm text-slate-500">No school admins yet.</li>}</ul></section><section className={`${Nr} overflow-hidden`}><div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800"><h3 className="font-bold text-slate-900 dark:text-white">Biggest schools (by users)</h3></div><ul className="p-6 space-y-4">{(a?.top_schools || []).map(y => <li key={y.school_id}><div className="flex justify-between text-sm mb-1"><span className="font-medium text-slate-900 dark:text-white truncate">{y.school_name || "Unknown school"}</span><span className="text-slate-500">{y.users.toLocaleString()}</span></div><div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-2 rounded-full bg-primary" style={{
                  width: `${y.users / g * 100}%`
                }} /></div></li>)}{!r && !a?.top_schools?.length && <li className="text-sm text-slate-500">No users yet.</li>}</ul></section></div></div></div>;
};
