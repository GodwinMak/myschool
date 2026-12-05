// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { NavLink } from "react-router-dom";
import { Outlet } from "react-router-dom";

export const W_Component = ({
  isOpen,
  onClose
}) => {
  const r = useNavigate();
  const [o, c] = React.useState(0);
  React.useEffect(() => {
    const h = localStorage.getItem("token");
    axios.get("https://api.myschool.co.tz/api/system-admin/platform/demo-requests?status=NEW", {
      headers: {
        Authorization: h ? `Bearer ${h}` : ""
      }
    }).then(x => c((x.data.requests || []).length)).catch(() => {});
  }, []);
  const m = () => {
    localStorage.clear();
    r("/login");
  };
  return <><div className={`fixed inset-0 bg-black/30 z-30 lg:hidden transition-opacity duration-200 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} onClick={onClose} aria-hidden={!isOpen} /><aside className={`fixed lg:static top-0 left-0 h-full w-64 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-4 z-40 transform transition-transform duration-200
        ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`} aria-label="Sidebar"><div><div className="flex items-center gap-3 mb-8"><div className="bg-primary rounded-lg p-2 flex items-center justify-center"><span className="material-symbols-outlined text-white">school</span></div><div><h1 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-none">MYSCHOOL</h1><p className="text-slate-500 text-xs font-medium">System Administrator</p></div></div><nav className="space-y-1"><NavLink className={({
            isActive
          }) => ["flex items-center gap-3 px-3 py-2 rounded-lg transition-colors", isActive ? "bg-primary text-white" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"].join(" ")} to="/system-admin-dashboard" end={true}><span className="material-symbols-outlined text-[20px] fill-1">dashboard</span><span className="text-sm">Dashboard</span></NavLink><NavLink className={({
            isActive
          }) => ["flex items-center gap-3 px-3 py-2 rounded-lg transition-colors", isActive ? "bg-primary text-white" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"].join(" ")} to="/system-admin-dashboard/schools"><span className="material-symbols-outlined text-[20px]">domain</span><span className="text-sm">Schools</span></NavLink><NavLink className={({
            isActive
          }) => ["flex items-center gap-3 px-3 py-2 rounded-lg transition-colors", isActive ? "bg-primary text-white" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"].join(" ")} to="/system-admin-dashboard/users"><span className="material-symbols-outlined text-[20px]">group</span><span className="text-sm">Users</span></NavLink><NavLink className={({
            isActive
          }) => ["flex items-center gap-3 px-3 py-2 rounded-lg transition-colors", isActive ? "bg-primary text-white" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"].join(" ")} to="/system-admin-dashboard/demo-requests"><span className="material-symbols-outlined text-[20px]">contact_phone</span><span className="text-sm">Demo requests</span>{o > 0 && <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-semibold text-white">{o}</span>}</NavLink></nav><button className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors w-full mt-4" onClick={m}><span className="material-symbols-outlined text-[20px]">logout</span><span className="text-sm">Logout</span></button><div className="mt-10 pt-10 border-t border-slate-200 dark:border-slate-800"><NavLink className={({
            isActive
          }) => ["flex items-center gap-3 px-3 py-2 rounded-lg transition-colors", isActive ? "bg-primary text-white" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"].join(" ")} to="/system-admin-dashboard/settings"><span className="material-symbols-outlined text-[20px]">settings</span><span className="text-sm">Settings</span></NavLink></div></div></aside></>;
};

export const __ = ({
  onMenuClick
}) => <><header className="h-16 flex items-center justify-between px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"><div className="flex items-center gap-4"><button className="lg:hidden p-2 rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary" onClick={onMenuClick} aria-label="Open sidebar menu"><span className="material-symbols-outlined text-2xl">menu</span></button></div><div className="flex items-center flex-1 max-w-md"><div className="relative w-full"><span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xl">search</span><input className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary focus:bg-white dark:focus:bg-slate-700 transition-all" placeholder="Search schools, users, or logs..." type="text" /></div></div><div className="flex items-center gap-4"><button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg relative"><span className="material-symbols-outlined">notifications</span><span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900" /></button><button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"><span className="material-symbols-outlined">settings</span></button></div></header></>;

export const SystemAdminLayout = () => {
  const [isOpen, n] = React.useState(false);
  return <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 antialiased overflow-hidden"><div className="flex h-screen w-full overflow-hidden"><W_Component isOpen={isOpen} onClose={() => n(false)} /><main className="flex-1 flex flex-col h-full overflow-hidden bg-background-light dark:bg-background-dark relative"><__ onMenuClick={() => n(r => !r)} /><Outlet /></main></div></div>;
};
