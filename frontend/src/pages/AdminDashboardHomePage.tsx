// @ts-nocheck
import { Link } from "react-router-dom";
import { usePermissions, ye } from "./AdminDashboardLayout";
import { GS } from "./AdminDashboardUsersPage";

export const QSComponent = () => {
  const a = usePermissions();
  const n = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null") || {};
    } catch {
      return {};
    }
  })();
  const r = a.classes.reduce((c, m) => c + m.subjects.length, 0);
  const o = a.classes.reduce((c, m) => c + m.students, 0);
  return <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-8"><div><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome{n.first_name ? `, ${n.first_name}` : ""}</h2><p className="text-slate-500 text-sm mt-1">Your classes and the subjects you teach.</p></div><section className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">{[{
        icon: "play_lesson",
        tone: "bg-emerald-50 text-emerald-600",
        label: "My classes",
        value: a.classes.length
      }, {
        icon: "auto_stories",
        tone: "bg-orange-50 text-orange-600",
        label: "Subjects I teach",
        value: r
      }, {
        icon: "school",
        tone: "bg-blue-50 text-blue-600",
        label: "My students",
        value: o
      }].map(c => <div className={`${ye} p-5 flex items-center gap-4`} key={c.label}><div className={`p-3 rounded-lg ${c.tone}`}><span className="material-symbols-outlined text-2xl">{c.icon}</span></div><div><p className="text-slate-500 text-sm font-medium">{c.label}</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{c.value}</p></div></div>)}</section>{a.classes.length === 0 ? <div className={`${ye} p-6 text-sm text-slate-500`}>You have no class or subject yet. The head teacher or the admin will give you your classes and subjects.</div> : <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">{a.classes.map(c => <div className={`${ye} p-6 space-y-4`} key={c.id}><div className="flex items-start justify-between gap-3"><div><h3 className="text-lg font-bold text-slate-900 dark:text-white">{c.label}</h3><p className="text-sm text-slate-500">{c.students}{" student"}{c.students === 1 ? "" : "s"}{c.sub_classes.length ? ` · ${c.sub_classes.map(m => m.name).join(", ")}` : ""}</p></div><Link to={`/admin-dashboard/class-level-details?id=${c.id}`} className="text-sm font-semibold text-primary shrink-0">Open class</Link></div>{c.class_teacher.length > 0 && <p className="text-xs font-semibold uppercase tracking-wide text-primary bg-primary/10 rounded-full px-3 py-1 w-fit">Class teacher{c.class_teacher.some(m => m.sub_class) ? ` of ${c.class_teacher.map(m => m.sub_class).filter(Boolean).join(", ")}` : ""}</p>}<div><p className="text-sm font-semibold text-slate-700 mb-2">Subjects I teach here</p>{c.subjects.length === 0 ? <p className="text-sm text-slate-500">None. You are the class teacher only.</p> : <div className="flex flex-wrap gap-2">{c.subjects.map((m, h) => <span className="px-3 py-1 rounded-full bg-slate-100 text-sm text-slate-700" key={`${m.subject_id}${m.sub_class_level_id || ""}${h}`}>{m.name}{m.sub_class ? ` · ${m.sub_class}` : ""}</span>)}</div>}</div></div>)}</section>}<section className={`${ye} p-6`}><h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">Go to</h3><div className="grid grid-cols-1 sm:grid-cols-3 gap-3">{[{
          icon: "edit_calendar",
          label: "Exams and marks",
          to: "/admin-dashboard/academic/exams"
        }, {
          icon: "leaderboard",
          label: "Results and report cards",
          to: "/admin-dashboard/academic/results"
        }, {
          icon: "family_restroom",
          label: "My students",
          to: "/admin-dashboard/users"
        }].map(c => <Link to={c.to} className="flex items-center gap-3 px-4 py-3 rounded-lg border border-slate-200 text-sm font-medium hover:border-primary/50" key={c.to}><span className="material-symbols-outlined text-primary">{c.icon}</span>{c.label}</Link>)}</div></section></div>;
};

export const YS = {
  PRIMARY: "Primary",
  "O-Level": "O-Level",
  "A-Level": "A-Level"
};

export const $u = a => `TSh ${Math.round(a).toLocaleString("en-US")}`;

export const R0 = a => new Date(a + "T00:00:00").toLocaleDateString("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

export const FS = {
  STUDENT: "Student",
  TEACHER: "Teacher",
  PARENT: "Parent"
};

export const LnComponent = ({
  icon,
  tone,
  label,
  value,
  hint,
  to: m
}) => {
  const h = <div className={`${ye} p-5 flex items-center gap-4 hover:border-primary/50 transition-colors h-full`}><div className={`p-3 rounded-lg ${tone}`}><span className="material-symbols-outlined text-2xl">{icon}</span></div><div className="min-w-0"><p className="text-slate-500 text-sm font-medium">{label}</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>{hint && <p className="text-xs text-slate-400 truncate">{hint}</p>}</div></div>;
  return m ? <Link to={m}>{h}</Link> : h;
};

export const AdminDashboardHomePage = () => {
  const a = usePermissions();
  return a.loading ? <div className="p-8 text-sm text-slate-500">Loading dashboard...</div> : a.scope === "OWN" ? <QSComponent /> : <GS />;
};
