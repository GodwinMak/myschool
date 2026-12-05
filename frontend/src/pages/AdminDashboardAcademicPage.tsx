// @ts-nocheck
import { Link } from "react-router-dom";
import { usePermissions, ye } from "./AdminDashboardLayout";

export const J0 = "/admin-dashboard/academic";

export const kk = [{
  to: `${J0}/exams`,
  icon: "edit_calendar",
  tint: "bg-sky-50 text-sky-600",
  title: "Exams and marks",
  text: "Create an exam for a subject in every sub-class or only chosen ones, then enter the marks."
}, {
  to: `${J0}/results`,
  icon: "leaderboard",
  tint: "bg-emerald-50 text-emerald-600",
  title: "Results and ranking",
  text: "See results by student, sub-class or whole class, with positions. Print report cards and result sheets."
}];

export const AdminDashboardAcademicPage = () => {
  const {
    can
  } = usePermissions();
  return <main className="flex-1 p-6 lg:p-10 mx-auto w-full overflow-y-auto space-y-8"><div><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Academic</h2><p className="text-slate-500 text-sm mt-1">Exams, marks and results. Create the exams, then enter marks.</p></div><div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">{kk.filter(n => !n.adminOnly || can.edit_calendar).map(n => <Link to={n.to} className={`${ye} p-6 flex flex-col gap-4 hover:border-primary/50 hover:shadow-md transition-all`} key={n.to}><div className={`p-3 rounded-lg w-fit ${n.tint}`}><span className="material-symbols-outlined text-3xl">{n.icon}</span></div><div className="flex-1"><h3 className="text-lg font-bold text-slate-900 dark:text-white">{n.title}</h3><p className="text-sm text-slate-500 mt-1">{n.text}</p></div><span className="text-sm font-semibold text-primary inline-flex items-center gap-1">{"Open "}<span className="material-symbols-outlined text-base">arrow_forward</span></span></Link>)}</div></main>;
};
