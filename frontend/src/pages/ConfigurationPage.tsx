// @ts-nocheck
import { useNavigate } from "react-router-dom";
import { NavLink } from "react-router-dom";
import { useLocation } from "react-router-dom";
import * as React from "react";
import { toast } from "react-toastify";
import { Outlet } from "react-router-dom";

export const I2 = () => {
  const a = useNavigate();
  let n = true;
  try {
    n = JSON.parse(localStorage.getItem("user") || "null")?.school?.setup_completed !== false;
  } catch {}
  const r = () => {
    localStorage.clear();
    a("/login");
  };
  return <nav className="bg-surface-light dark:bg-surface-dark border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex justify-between h-16"><div className="flex"><div className="flex-shrink-0 flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg">S</div><span className="font-bold text-xl text-gray-900 dark:text-white tracking-tight">MYSCHOOL</span></div><div className="hidden sm:ml-8 sm:flex sm:space-x-8 items-center"><NavLink to="/configuration" className="border-primary text-gray-900 dark:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">School setup</NavLink>{n && <NavLink to="/admin-dashboard" className="text-gray-900 dark:text-white inline-flex items-center px-1 pt-1 text-sm font-medium">Dashboard</NavLink>}</div></div><div className="flex items-center"><button onClick={r} className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-primary"><span className="material-symbols-outlined text-[20px]">logout</span>Log out</button></div></div></div></nav>;
};

export const yo = "tab-btn w-full flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200";

export const vo = "bg-primary text-white shadow-md";

export const jo = "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white";

export const Q2 = () => {
  const a = useLocation();
  const [n, r] = React.useState({});
  React.useEffect(() => {
    const p = () => {
      try {
        const g = localStorage.getItem("configProgress");
        r(g ? JSON.parse(g) : {});
      } catch {
        r({});
      }
    };
    p();
    window.addEventListener("config-progress", p);
    return () => window.removeEventListener("config-progress", p);
  }, [a.pathname]);
  const c = !!localStorage.getItem("school") && !!n.school;
  const m = c && !!n.classFees;
  const h = m && !!n.grading;
  const x = p => {
    p.preventDefault();
    toast.info("Complete previous step first");
  };
  return <><div className="lg:col-span-1"><nav aria-label="Sidebar" className="space-y-1"><NavLink to="/configuration" end={true} className={({
          isActive
        }) => `${yo} ${isActive ? vo : jo}`}><span className="material-symbols-outlined mr-3 text-lg">school</span><span className="truncate">School Profile</span></NavLink><NavLink to="/configuration/class-fees" className={({
          isActive
        }) => `${yo} ${isActive ? vo : jo} ${c ? "" : "opacity-50 cursor-not-allowed"}`} onClick={c ? undefined : x} aria-disabled={!c}><span className="material-symbols-outlined mr-3 text-lg">payments</span><span className="truncate">Class Level Setup</span></NavLink><NavLink to="/configuration/grading-scale" className={({
          isActive
        }) => `${yo} ${isActive ? vo : jo} ${m ? "" : "opacity-50 cursor-not-allowed"}`} onClick={m ? undefined : x} aria-disabled={!m}><span className="material-symbols-outlined mr-3 text-lg">grade</span><span className="truncate">Grading Scale</span></NavLink><NavLink to="/configuration/finish" className={({
          isActive
        }) => `${yo} ${isActive ? vo : jo} ${h ? "" : "opacity-50 cursor-not-allowed"}`} onClick={h ? undefined : x} aria-disabled={!h}><span className="material-symbols-outlined mr-3 text-lg">task_alt</span><span className="truncate">Finish</span></NavLink></nav><div className="mt-8 bg-white dark:bg-surface-dark rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-800"><div className="flex items-start"><div className="flex-shrink-0"><span className="material-symbols-outlined mr-3 text-lg text-primary text-xl">help_outline</span></div><div className="ml-3 w-0 flex-1"><p className="text-sm font-medium text-gray-900 dark:text-white">Need Help?</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Contact support if you need assistance configuring complex fee structures.</p><div className="mt-3"><a className="text-xs font-medium text-primary hover:text-primary-700" href="#">Contact Support →</a></div></div></div></div></div></>;
};

export const ConfigurationPage = () => <div className="bg-background-light dark:bg-background-dark font-display text-slate-custom dark:text-gray-300 min-h-screen flex flex-col"><I2 /><main className="flex-grow  px-4 sm:px-6 lg:px-8 py-8 w-full"><div className="mb-8"><h1 className="text-3xl font-bold text-gray-900 dark:text-white">School Configuration</h1><p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Manage your institution's profile, academic structure, and financial settings.</p></div><div className="grid grid-cols-1 lg:grid-cols-5 gap-8"><Q2 /><div className="lg:col-span-4"><div className="bg-surface-light dark:bg-surface-dark shadow-lg rounded-xl border border-gray-100 dark:border-gray-800 min-h-[600px]"><Outlet /></div></div></div></main></div>;
