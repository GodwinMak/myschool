// @ts-nocheck
import { useNavigate } from "react-router-dom";
import { NavLink } from "react-router-dom";
import * as React from "react";
import { Outlet } from "react-router-dom";
import { ChatProvider, Ob, Tb, useChat } from "./AdminDashboardLayout";

export const h2 = [{
  to: "/parent-dashboard",
  label: "Overview",
  icon: "dashboard",
  end: true
}, {
  to: "/parent-dashboard/fees",
  label: "Fees",
  icon: "payments"
}, {
  to: "/parent-dashboard/reports",
  label: "Exam reports",
  icon: "assignment"
}, {
  to: "/parent-dashboard/chat",
  label: "Chat",
  icon: "chat",
  chat: true
}, {
  to: "/parent-dashboard/announcements",
  label: "Announcements",
  icon: "campaign"
}, {
  to: "/parent-dashboard/attendance",
  label: "Attendance",
  icon: "how_to_reg"
}, {
  to: "/parent-dashboard/calendar",
  label: "Calendar",
  icon: "calendar_month"
}];

export const X2Component = ({
  isOpen,
  onClose
}) => {
  const r = useNavigate();
  const o = useChat()?.unreadTotal || 0;
  const c = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null") || {};
    } catch {
      return {};
    }
  })();
  const m = [c.first_name, c.last_name].filter(Boolean).join(" ") || c.username || c.email || "Parent";
  const h = [c.first_name, c.last_name].filter(Boolean).map(p => p[0]).join("").toUpperCase() || m[0]?.toUpperCase() || "P";
  const x = p => `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${p ? "bg-primary/10 text-primary font-semibold" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"}`;
  return <><div className={`fixed inset-0 bg-black/30 z-30 lg:hidden transition-opacity duration-200 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} onClick={onClose} aria-hidden={!isOpen} /><aside className={`fixed lg:static top-0 left-0 h-full w-64 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-4 z-40 transform transition-transform duration-200 ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`} aria-label="Sidebar"><div className="flex flex-col gap-6"><div className="flex items-center gap-3 px-2"><div className="h-10 w-10 rounded-lg bg-primary text-white flex items-center justify-center"><span className="material-symbols-outlined">school</span></div><div><h1 className="font-bold text-slate-900 dark:text-white leading-tight">MYSCHOOL</h1><p className="text-xs text-slate-500">Parent Portal</p></div></div><nav className="flex flex-col gap-1">{h2.map(p => <NavLink to={p.to} end={p.end} onClick={onClose} className={({
            isActive
          }) => x(isActive)} key={p.to}><span className="material-symbols-outlined">{p.icon}</span><p className="text-sm font-medium flex-1">{p.label}</p>{"chat" in p && o > 0 && <span className="bg-[#25d366] text-white text-xs rounded-full px-1.5 min-w-[20px] h-5 flex items-center justify-center">{o}</span>}</NavLink>)}</nav></div><div className="flex items-center gap-3 px-3 py-3 border-t border-slate-100 dark:border-slate-800 mt-4"><NavLink to="/parent-dashboard/profile" onClick={onClose} title="Edit my profile" className="flex items-center gap-3 flex-1 min-w-0 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 -m-1 p-1"><div className="h-10 w-10 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">{h}</div><div className="flex flex-col flex-1 min-w-0"><p className="text-slate-900 dark:text-white text-sm font-medium truncate">{m}</p><p className="text-slate-500 dark:text-slate-400 text-xs truncate">Parent</p></div></NavLink><button title="Log out" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" onClick={() => {
          localStorage.clear();
          r("/login");
        }}><span className="material-symbols-outlined text-xl">logout</span></button></div></aside></>;
};

export const F2Component = ({
  onMenuClick
}) => <><header className="h-16 bg-white dark:bg-[#1a2332] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-40"><div className="flex items-center gap-4 lg:hidden"><button className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-primary" onClick={onMenuClick} aria-label="Open sidebar menu"><span className="material-symbols-outlined">menu</span></button><h1 className="font-bold text-lg text-slate-900 dark:text-white">MYSCHOOL</h1></div><div className="hidden lg:block"><h2 className="text-xl font-bold text-slate-900 dark:text-white">Parent Portal</h2><p className="text-xs text-slate-500 dark:text-slate-400">Your children's fees, exam reports and the school calendar.</p></div><div className="flex items-center gap-4"><Tb /><Ob home="/parent-dashboard" /></div></header></>;

export const ParentDashboardLayout = () => {
  const [isOpen, n] = React.useState(false);
  return <ChatProvider><div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 antialiased overflow-hidden"><div className="flex h-screen w-full overflow-hidden"><X2Component isOpen={isOpen} onClose={() => n(false)} /><main className="flex-1 flex flex-col h-full overflow-hidden bg-background-light dark:bg-background-dark relative"><F2Component onMenuClick={() => n(r => !r)} /><Outlet /></main></div></div></ChatProvider>;
};
