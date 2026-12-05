// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { NavLink } from "react-router-dom";
import { API_BASE_URL, apiMessage, authHeaders, usePermissions, ye } from "./AdminDashboardLayout";
import { $u, FS, LnComponent, R0, YS } from "./AdminDashboardHomePage";
import { VeComponent } from "./LandingPage";
import { Rt } from "./SystemAdminDashboardSchoolsPage";

export const GS = () => {
  const a = useNavigate();
  const n = usePermissions();
  const [r, o] = React.useState(null);
  const [c, m] = React.useState("");
  if (React.useEffect(() => {
    axios.get(`${API_BASE_URL}/api/school/dashboard/summary`, {
      headers: authHeaders()
    }).then(j => o(j.data)).catch(j => m(apiMessage(j, "Could not load the dashboard")));
  }, []), c) {
    return <div className="p-8"><p className="text-sm text-red-700 bg-red-50 rounded-lg px-4 py-3">{c}</p></div>;
  }
  if (!r) {
    return <div className="p-8 text-sm text-slate-500">Loading dashboard...</div>;
  }
  const {
    totals,
    gender,
    fees
  } = r;
  const g = Math.max(1, ...r.classes.map(j => j.students));
  const y = fees && fees.total > 0 ? Math.round(fees.paid / fees.total * 100) : 0;
  const b = gender.male + gender.female;
  return <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-8">{n.isAdmin && r.attention.length > 0 && <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2"><h3 className="text-sm font-bold text-amber-900 flex items-center gap-2"><span className="material-symbols-outlined text-lg">flag</span>Needs your attention</h3><ul className="space-y-1">{r.attention.map(j => <li className="text-sm text-amber-900 flex items-center justify-between gap-3" key={j.key}><span>{j.text}</span><Link to={j.link} className="font-semibold text-amber-900 underline shrink-0">Fix</Link></li>)}</ul></section>}<section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6"><LnComponent icon="school" tone="bg-blue-50 text-blue-600" label="Students" value={totals.students} hint={b ? `${gender.male} boys · ${gender.female} girls` : undefined} to="/admin-dashboard/users" /><LnComponent icon="person_apron" tone="bg-indigo-50 text-indigo-600" label="Teachers" value={totals.teachers} hint={`${r.teaching.teachers_with_subjects} teaching subjects`} to="/admin-dashboard/users" /><LnComponent icon="family_restroom" tone="bg-purple-50 text-purple-600" label="Parents" value={totals.parents} to="/admin-dashboard/users" /><LnComponent icon="play_lesson" tone="bg-emerald-50 text-emerald-600" label="Classes" value={totals.classes} hint={totals.sub_classes ? `${totals.sub_classes} sub-classes` : "No sub-classes"} to="/admin-dashboard/classes" /><LnComponent icon="auto_stories" tone="bg-orange-50 text-orange-600" label="Subjects" value={totals.subjects} hint={`${totals.allocations} teacher allocations`} to={n.can.see_subjects ? "/admin-dashboard/subject-allocation" : undefined} /><LnComponent icon="calendar_today" tone="bg-teal-50 text-teal-600" label="Current term" value={r.current_terms.length ? r.current_terms.map(j => j.name).filter((j, C, N) => N.indexOf(j) === C).join(" / ") : "None running"} hint={r.current_terms[0] ? `Until ${R0(r.current_terms[0].end_date)}` : r.next_term ? `${r.next_term.name} starts ${R0(r.next_term.start_date)}` : "Set up your terms"} to={n.can.see_settings ? "/admin-dashboard/settings" : undefined} /></section><section className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6"><div className={`${ye} p-6 lg:col-span-2`}><div className="flex items-center justify-between mb-4"><h3 className="text-base font-bold text-slate-900 dark:text-white">Students per class</h3><div className="flex gap-2 text-xs text-slate-500">{r.by_level.map(j => <span className="px-2 py-0.5 rounded-full bg-slate-100" key={j.school_level}>{YS[j.school_level]}{": "}{j.students}</span>)}</div></div>{r.classes.length === 0 ? <p className="text-sm text-slate-500">No classes yet.{" "}<Link className="text-primary font-semibold" to="/admin-dashboard/classes">Create classes</Link></p> : <ul className="space-y-2.5">{r.classes.map(j => <li key={j.id}><Link to={`/admin-dashboard/class-level-details?id=${j.id}`} className="flex items-center gap-3 group"><span className="w-20 text-sm font-medium text-slate-700 shrink-0">{j.label}</span><span className="flex-1 h-6 bg-slate-100 rounded overflow-hidden"><span className="block h-full bg-primary/80 group-hover:bg-primary rounded" style={{
                  width: `${j.students / g * 100}%`
                }} /></span><span className="w-24 text-right text-sm text-slate-600 shrink-0">{j.students}{j.sub_classes.length > 0 && <span className="text-xs text-slate-400">{" · "}{j.sub_classes.length}{" sub"}</span>}</span></Link></li>)}</ul>}</div><div className={`${ye} p-6 space-y-5`}>{fees && <h3 className="text-base font-bold text-slate-900 dark:text-white">{"Fees "}{fees.year}</h3>}{fees ? fees.structure_missing ? <p className="text-sm text-slate-500">{"No fee structure for "}{fees.year}{" yet. "}<Link className="text-primary font-semibold" to="/admin-dashboard/finances">Set it up</Link>.</p> : fees.accounts === 0 ? <p className="text-sm text-slate-500">No students with a class yet.</p> : <><div><div className="flex justify-between text-sm mb-1.5"><span className="text-slate-500">Collected</span><span className="font-semibold text-slate-800">{y}%</span></div><div className="h-3 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500" style={{
                width: `${y}%`
              }} /></div></div><dl className="text-sm space-y-2"><div className="flex justify-between"><dt className="text-slate-500">Total fees expected</dt><dd className="font-semibold">{$u(fees.total)}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Paid</dt><dd className="font-semibold text-emerald-700">{$u(fees.paid)}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Outstanding</dt><dd className="font-semibold text-red-600">{$u(fees.balance)}</dd></div></dl></> : null}{b > 0 && <div className="pt-4 border-t border-slate-100"><p className="text-sm text-slate-500 mb-1.5">Boys / girls</p><div className="h-3 flex rounded-full overflow-hidden bg-slate-100"><div className="bg-blue-500" style={{
              width: `${gender.male / b * 100}%`
            }} /><div className="bg-pink-400 flex-1" /></div><div className="flex justify-between text-xs text-slate-500 mt-1.5"><span>{gender.male}{" boys"}</span><span>{gender.female}{" girls"}</span></div></div>}</div></section>{n.isAdmin && <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6"><div className={`${ye} p-6 lg:col-span-2`}><h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Quick actions</h3><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{[{
            icon: "person_add",
            label: "Add student",
            to: "/admin-dashboard/student"
          }, {
            icon: "person_apron",
            label: "Add teacher",
            to: "/admin-dashboard/teacher"
          }, {
            icon: "family_restroom",
            label: "Add parent",
            to: "/admin-dashboard/parent"
          }, {
            icon: "play_lesson",
            label: "Classes & sub-classes",
            to: "/admin-dashboard/classes"
          }, {
            icon: "auto_stories",
            label: "Manage subjects",
            to: "/admin-dashboard/subject-allocation/manage"
          }, {
            icon: "assignment_ind",
            label: "Allocate subjects to teachers",
            to: "/admin-dashboard/subject-allocation/teachers"
          }, {
            icon: "settings",
            label: "Terms & fees settings",
            to: "/admin-dashboard/settings"
          }].map(j => <button type="button" onClick={() => a(j.to)} className="flex items-center gap-3 px-4 py-3 rounded-lg border border-slate-200 text-left text-sm font-medium text-slate-700 hover:border-primary/50 hover:bg-primary/5" key={j.label}><span className="material-symbols-outlined text-primary">{j.icon}</span>{j.label}</button>)}</div></div><div className={`${ye} p-6`}><h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Recently added</h3>{r.recent.length === 0 ? <p className="text-sm text-slate-500">Nobody yet.</p> : <ul className="space-y-3">{r.recent.map(j => <li className="flex items-center justify-between text-sm" key={j.id}><span className="font-medium text-slate-800 truncate">{j.name}</span><span className="text-xs text-slate-400 shrink-0 ml-2">{FS[j.role]}{" · "}{new Date(j.added).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short"
              })}</span></li>)}</ul>}</div></section>}</div>;
};

export const fo = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const VS = () => {
  const a = usePermissions();
  const n = a.can.edit_users;
  const r = a.scope === "OWN";
  const o = localStorage.getItem("token");
  const [c, m] = React.useState({
    students: 0,
    teachers: 0,
    parents: 0
  });
  const [h, x] = React.useState([]);
  const [value, g] = React.useState("");
  const [y, b] = React.useState("");
  const [j, C] = React.useState("");
  React.useEffect(() => {
    const X = setTimeout(() => {
      C(y.trim());
      onPage(1);
    }, 300);
    return () => clearTimeout(X);
  }, [y]);
  const [page, onPage] = React.useState(1);
  const [pageSize, T] = React.useState(10);
  const [total, O] = React.useState(0);
  const [B, S] = React.useState(false);
  const [M, V] = React.useState(false);
  const ee = useNavigate();
  React.useEffect(() => {
    (async () => {
      try {
        const P = await axios.get(`${fo}/api/school/dashboard/summary`, {
          headers: {
            Authorization: `Bearer ${o}`
          }
        });
        m({
          students: P.data.totals.students,
          teachers: P.data.totals.teachers,
          parents: P.data.totals.parents
        });
      } catch {}
    })();
  }, []);
  React.useEffect(() => {
    (async () => {
      S(true);
      try {
        const P = {
          page,
          limit: pageSize
        };
        if (value) {
          P.role = value;
        }
        if (j) {
          P.q = j;
        }
        const A = await axios.get(`${fo}/api/user`, {
          params: P,
          headers: {
            Authorization: `Bearer ${o}`
          }
        });
        x(A.data.users);
        O(A.data.total);
      } catch {
        toast.error("Failed to fetch users");
      } finally {
        S(false);
      }
    })();
  }, [page, pageSize, value, j]);
  const le = async X => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await axios.delete(`${fo}/api/user/${X}`, {
          headers: {
            Authorization: `Bearer ${o}`
          }
        });
        toast.success("User deleted");
        x(P => P.filter(A => A.id !== X));
        O(P => Math.max(0, P - 1));
        if (h.length === 1 && page > 1) {
          onPage(P => P - 1);
        }
      } catch {
        toast.error("Failed to delete user");
      }
    }
  };
  const U = async () => {
    V(true);
    try {
      const X = {
        download: "excel"
      };
      if (value) {
        X.role = value;
      }
      if (j) {
        X.q = j;
      }
      const P = await axios.get(`${fo}/api/user`, {
        params: X,
        headers: {
          Authorization: `Bearer ${o}`
        },
        responseType: "blob"
      });
      const A = window.URL.createObjectURL(new Blob([P.data]));
      const z = document.createElement("a");
      z.href = A;
      z.setAttribute("download", "users.xlsx");
      document.body.appendChild(z);
      z.click();
      z.remove();
    } catch {
      toast.error("Failed to download Excel");
    } finally {
      V(false);
    }
  };
  return <div className="overflow-x-hidden">{n && <header className="fixed right-0 left-64 h-20 bg-slate-50/80 backdrop-blur-md flex justify-end items-center px-8 z-40"><div className="flex items-center gap-3"><NavLink to="/admin-dashboard/parent" className="flex items-center gap-2 bg-white text-on-surface border border-outline-variant px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm active:scale-95"><span className="material-symbols-outlined text-orange-500" data-icon="person_add">person_add</span>Add Parent</NavLink><NavLink to="/admin-dashboard/teacher" className="flex items-center gap-2 bg-white text-on-surface border border-outline-variant px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm active:scale-95"><span className="material-symbols-outlined text-blue-500" data-icon="person_add">person_add</span>Add Teacher</NavLink><NavLink to="/admin-dashboard/student" className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm active:scale-95"><span className="material-symbols-outlined" data-icon="person_add">person_add</span>Add Student</NavLink></div></header>}<main className={`${n ? "mt-20" : "mt-2"} p-8 space-y-8`}>{!r && <section className="grid grid-cols-4 gap-6"><div className="bg-white p-6 rounded-xl shadow-sm border border-transparent hover:border-primary-fixed transition-all group"><div className="flex items-center justify-between mb-4"><div className="p-2 bg-slate-100 rounded-lg group-hover:bg-primary-container transition-colors"><span className="material-symbols-outlined text-slate-600 group-hover:text-primary" data-icon="groups">groups</span></div><span className="text-[10px] font-bold text-tertiary px-2 py-1 bg-tertiary-container rounded-full">+12%</span></div><p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Total Users</p><h3 className="text-2xl font-bold mt-1">{c.students + c.teachers + c.parents}</h3></div><div className="bg-white p-6 rounded-xl shadow-sm border border-transparent hover:border-primary-fixed transition-all group"><div className="flex items-center justify-between mb-4"><div className="p-2 bg-slate-100 rounded-lg group-hover:bg-primary-container transition-colors"><span className="material-symbols-outlined text-slate-600 group-hover:text-primary" data-icon="co_present">co_present</span></div></div><p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Teachers</p><h3 className="text-2xl font-bold mt-1">{c.teachers}</h3></div><div className="bg-white p-6 rounded-xl shadow-sm border border-transparent hover:border-primary-fixed transition-all group"><div className="flex items-center justify-between mb-4"><div className="p-2 bg-slate-100 rounded-lg group-hover:bg-primary-container transition-colors"><span className="material-symbols-outlined text-slate-600 group-hover:text-primary" data-icon="school">school</span></div></div><p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Students</p><h3 className="text-2xl font-bold mt-1">{c.students}</h3></div><div className="bg-white p-6 rounded-xl shadow-sm border border-transparent hover:border-primary-fixed transition-all group"><div className="flex items-center justify-between mb-4"><div className="p-2 bg-slate-100 rounded-lg group-hover:bg-primary-container transition-colors"><span className="material-symbols-outlined text-slate-600 group-hover:text-primary" data-icon="family_restroom">family_restroom</span></div></div><p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Parents</p><h3 className="text-2xl font-bold mt-1">{c.parents}</h3></div></section>}<section className="bg-white rounded-xl shadow-sm overflow-hidden"><div className="p-6 border-b border-slate-100 flex justify-between items-center"><div className="flex items-center gap-4"><h4 className="font-bold text-slate-900">User Directory</h4><div className="h-4 w-[1px] bg-slate-200" /><div className="flex items-center gap-2"><label className="text-xs font-semibold text-slate-400">Filter by:</label><VeComponent className="text-xs font-medium border-none bg-surface-container rounded-lg py-1.5 pl-3 pr-8 focus:ring-1 focus:ring-primary" value={value} onChange={X => {
                g(X.target.value);
                onPage(1);
              }}><option value="">{r ? "Students and parents" : "All Roles"}</option>{!r && <option value="TEACHER">Teachers</option>}<option value="STUDENT">Students</option><option value="PARENT">Parents</option></VeComponent></div></div><div className="flex items-center gap-2"><div className="relative"><span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xl">search</span><input value={y} onChange={X => b(X.target.value)} placeholder="Search name, email, phone, adm. no" className="w-64 pl-9 pr-8 py-2 text-sm rounded-lg bg-surface-container border-none focus:ring-1 focus:ring-primary outline-none" />{y && <button onClick={() => b("")} title="Clear" className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><span className="material-symbols-outlined text-lg">close</span></button>}</div>{n && <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors disabled:opacity-60" onClick={U} disabled={M} title="Download Excel"><span className="material-symbols-outlined">download</span></button>}</div></div><div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead className="bg-slate-50/50"><tr><th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">User</th><th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</th><th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Role</th><th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Assigned School/Class</th><th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Day / Boarding</th><th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</th><th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{B ? <tr><td colSpan={7} className="text-center py-8 text-slate-400">Loading...</td></tr> : h.length === 0 ? <tr><td colSpan={7} className="text-center py-8 text-slate-400">No users found.</td></tr> : h.map(X => <tr className="hover:bg-slate-50/80 transition-colors group" key={X.id}><td className="px-6 py-4"><div className="flex items-center gap-3"><img alt="User Photo" className="w-10 h-10 rounded-full object-cover ring-2 ring-white" src={X.photoUrl || "/user.png"} onError={P => P.currentTarget.src = "/avatar-placeholder.png"} /><div><p className="text-sm font-bold text-slate-900">{[X.first_name, X.middle_name, X.last_name].filter(Boolean).join(" ") || "-"}</p><p className="text-[10px] text-slate-400 font-medium">{"ID: "}{X.id?.slice(0, 8) || "-"}</p></div></div></td><td className="px-6 py-4 text-sm text-slate-600">{X.email || "-"}</td><td className="px-6 py-4"><span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-tight ${X.role === "TEACHER" ? "bg-blue-50 text-blue-600" : X.role === "STUDENT" ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600"}`}>{X.role || "-"}</span></td><td className="px-6 py-4 text-sm text-slate-600">{X.reg_school?.school_name || "Not Assigned"}</td><td className="px-6 py-4 text-sm">{X.role === "STUDENT" ? <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-tight ${X.residence === "BOARDING" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{X.residence === "BOARDING" ? "Boarding" : "Day"}</span> : <span className="text-slate-300">-</span>}</td><td className="px-6 py-4"><div className={`w-10 h-5 rounded-full relative flex items-center px-0.5 ${X.status ? "bg-primary" : "bg-slate-200"}`}><div className="w-4 h-4 bg-white rounded-full shadow-sm ml-auto" /></div></td><td className="px-6 py-4 text-right">{n ? <div className="flex items-center justify-end gap-1"><button className="p-2 text-slate-400 hover:text-primary transition-colors" title="Edit" onClick={() => {
                      if (X.role === "STUDENT") {
                        ee("/admin-dashboard/student?id=" + X.id);
                      } else {
                        if (X.role === "PARENT") {
                          ee("/admin-dashboard/parent?id=" + X.id);
                        } else {
                          if (X.role === "TEACHER") {
                            ee("/admin-dashboard/teacher?id=" + X.id);
                          }
                        }
                      }
                    }}><span className="material-symbols-outlined text-lg">edit</span></button><button className="p-2 text-slate-400 hover:text-error transition-colors" title="Delete" onClick={() => le(X.id)}><span className="material-symbols-outlined text-lg">delete</span></button></div> : <span className="text-slate-300">-</span>}</td></tr>)}</tbody></table></div><Rt page={page} pageSize={pageSize} total={total} onPage={onPage} onPageSize={X => {
          T(X);
          onPage(1);
        }} noun="users" /></section></main></div>;
};

export const AdminDashboardUsersPage = () => usePermissions().loading ? <div className="p-8 text-sm text-slate-500">Loading...</div> : <VS />;
