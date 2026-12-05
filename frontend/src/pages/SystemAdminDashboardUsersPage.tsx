// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ToastContainer } from "react-toastify";
import { VeComponent } from "./LandingPage";
import { Rt } from "./SystemAdminDashboardSchoolsPage";

export const L_ = ({
  isEditModalOpen,
  user,
  schools,
  onSave,
  onCancel
}) => {
  const [m, h] = React.useState({
    id: user.id,
    first_name: user.first_name || "",
    last_name: user.last_name || "",
    email: user.email || "",
    role: user.role || "",
    school_id: user.school_id || "",
    status: user.status ?? true,
    password: ""
  });
  const x = g => {
    const {
      name,
      value,
      type: j
    } = g.target;
    h(C => ({
      ...C,
      [name]: j === "checkbox" ? g.target.checked : value
    }));
  };
  const p = g => {
    g.preventDefault();
    onSave(m);
  };
  return isEditModalOpen ? <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"><div className="bg-white w-full max-w-lg rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200"><div className="px-8 py-6 border-b border-outline-variant flex justify-between items-center"><div><h3 className="text-xl font-bold text-on-surface">Edit User Profile</h3><p className="text-xs text-on-surface-variant mt-0.5">Update account details and permissions for this member.</p></div><button className="text-slate-400 hover:text-slate-600 transition-colors" onClick={onCancel} type="button" aria-label="Close"><span className="material-symbols-outlined">close</span></button></div><form className="p-8 space-y-6" onSubmit={p}><div className="grid grid-cols-2 gap-6"><div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">First Name</label><input className="w-full bg-slate-100 border-none rounded-lg px-4 py-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary transition-all" type="text" name="first_name" value={m.first_name} onChange={x} required={true} /></div><div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Last Name</label><input className="w-full bg-slate-100 border-none rounded-lg px-4 py-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary transition-all" type="text" name="last_name" value={m.last_name} onChange={x} required={true} /></div></div><div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label><input className="w-full bg-slate-100 border-none rounded-lg px-4 py-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary transition-all" type="email" name="email" value={m.email} onChange={x} required={true} /></div><div className="space-y-1.5"><label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">New Password</label><input className="w-full bg-slate-100 border-none rounded-lg px-4 py-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary transition-all" type="password" name="password" value={m.password} onChange={x} placeholder="Leave blank to keep unchanged" minLength={8} autoComplete="new-password" /><span className="text-xs text-slate-400">Leave blank to keep current password</span></div><div className="grid grid-cols-2 gap-6"><div className="space-y-1.5 relative"><label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Role</label><select className="w-full bg-slate-100 border-none rounded-lg px-4 py-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary transition-all appearance-none cursor-pointer" name="role" value={m.role} onChange={x} required={true}><option value="ADMIN">Admin</option><option value="TEACHER">Teacher</option><option value="STUDENT">Student</option><option value="PARENT">Parent</option></select><span className="material-symbols-outlined absolute right-3 top-[34px] pointer-events-none text-slate-400">expand_more</span></div><div className="space-y-1.5 relative"><label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Assigned School</label><select className="w-full bg-slate-100 border-none rounded-lg px-4 py-2.5 text-sm focus:bg-white focus:ring-2 focus:ring-primary transition-all appearance-none cursor-pointer" name="school_id" value={m.school_id || ""} onChange={x}><option value="">Unassigned</option>{schools.map(g => <option value={g.id} key={g.id}>{g.school_name}</option>)}</select><span className="material-symbols-outlined absolute right-3 top-[34px] pointer-events-none text-slate-400">expand_more</span></div></div><div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"><div><p className="text-sm font-semibold text-slate-900">User Status</p><p className="text-[11px] text-slate-500">Allow user to log in to the academy portal</p></div><label className="relative inline-flex items-center cursor-pointer"><input className="sr-only peer" type="checkbox" name="status" checked={m.status} onChange={x} /><div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" /><span className="ms-3 text-xs font-bold text-primary uppercase tracking-wide">Active</span></label></div><div className="flex items-center justify-end gap-3 pt-4"><button className="px-6 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" type="button" onClick={onCancel}>Cancel</button><button className="px-8 py-2.5 bg-primary text-white text-sm font-bold rounded-lg shadow-md hover:opacity-90 active:scale-95 transition-all" type="submit">Save Changes</button></div></form></div></div> : null;
};

export const xr = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const SystemAdminDashboardUsersPage = () => {
  const [a, n] = React.useState([]);
  const [r, o] = React.useState([]);
  const [c, m] = React.useState("");
  const [value, x] = React.useState("");
  const [p, onPage] = React.useState(1);
  const [pageSize, b] = React.useState(10);
  const [j, C] = React.useState(true);
  const [N, w] = React.useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [user, O] = React.useState(null);
  const B = R => {
    O(R);
    setIsEditModalOpen(true);
  };
  React.useEffect(() => {
    (async () => {
      try {
        const $ = localStorage.getItem("token");
        const q = {
          Authorization: $ ? `Bearer ${$}` : ""
        };
        const Q = async () => {
          const H = [];
          for (let te = 1; te <= 50; te++) {
            const D = (await axios.get(`${xr}/api/user`, {
              headers: q,
              params: {
                page: te,
                limit: 100
              }
            }))?.data?.users || [];
            if (H.push(...D), D.length < 100) {
              break;
            }
          }
          return H;
        };
        const [he, ge] = await Promise.all([Q(), axios.get(`${xr}/api/school`, {
          headers: {
            Authorization: $ ? `Bearer ${$}` : ""
          }
        })]);
        n(he);
        o(ge?.data?.schools || []);
      } catch ($) {
        toast.error($?.response?.data?.message || "Failed to load school admins");
      } finally {
        C(false);
      }
    })();
  }, []);
  const S = React.useMemo(() => {
    const R = new Map();
    r.forEach($ => {
      R.set($.id, $.school_name);
    });
    return R;
  }, [r]);
  const M = React.useMemo(() => a.map(R => {
    const $ = R.username || [R.first_name, R.last_name].filter(Boolean).join(" ");
    const q = R.school?.school_name || (R.school_id ? S.get(R.school_id) : null) || "Unassigned";
    return {
      ...R,
      displayName: $ || "Unknown",
      schoolName: q
    };
  }), [a, S]);
  const V = React.useMemo(() => {
    const R = c.trim().toLowerCase();
    return M.filter($ => {
      const q = R ? [$.displayName, $.email, $.id, $.schoolName].filter(Boolean).join(" ").toLowerCase().includes(R) : true;
      const Q = value ? $.school_id === value : true;
      return q && Q;
    });
  }, [M, c, value]);
  React.useEffect(() => {
    onPage(1);
  }, [c, value]);
  const ee = React.useMemo(() => {
    const R = (p - 1) * pageSize;
    return V.slice(R, R + pageSize);
  }, [V, p, pageSize]);
  const le = V.length;
  const U = V.filter(R => R.status).length;
  const X = V.filter(R => {
    if (!R.createdAt) {
      return false;
    }
    const $ = new Date(R.createdAt);
    return Date.now() - $.getTime() <= 10080 * 60 * 1e3;
  }).length;
  const P = async R => {
    const $ = !R.status;
    w(R.id);
    n(q => q.map(Q => Q.id === R.id ? {
      ...Q,
      status: $
    } : Q));
    try {
      const q = localStorage.getItem("token");
      await axios.patch(`${xr}/api/user/${R.id}/status`, {
        status: $
      }, {
        headers: {
          Authorization: q ? `Bearer ${q}` : ""
        }
      });
    } catch (q) {
      n(Q => Q.map(he => he.id === R.id ? {
        ...he,
        status: R.status
      } : he));
      toast.error(q?.response?.data?.message || "Failed to update status");
    } finally {
      w(null);
    }
  };
  const onSave = async R => {
    try {
      const $ = localStorage.getItem("token");
      const q = {
        ...R
      };
      if (!q.password) {
        delete q.password;
      }
      await axios.patch(`${xr}/api/auth/update-user/${R.id}`, q, {
        headers: {
          Authorization: $ ? `Bearer ${$}` : ""
        }
      });
      n(Q => Q.map(he => he.id === R.id ? {
        ...he,
        ...R,
        password: undefined
      } : he));
      toast.success("User updated successfully");
      setIsEditModalOpen(false);
      O(null);
    } catch ($) {
      toast.error($?.response?.data?.message || "Failed to update user");
    }
  };
  const z = async R => {
    if (window.confirm("Are you sure you want to delete this school admin? This action cannot be undone.")) {
      try {
        const $ = localStorage.getItem("token");
        await axios.delete(`${xr}/api/user/${R}`, {
          headers: {
            Authorization: $ ? `Bearer ${$}` : ""
          }
        });
        n(q => q.filter(Q => Q.id !== R));
        toast.success("User deleted successfully");
      } catch ($) {
        toast.error($?.response?.data?.message || "Failed to delete user");
      }
    }
  };
  return <><main className="flex-1 flex flex-col overflow-hidden"><header className="h-16   flex items-center justify-between px-8"><div className="flex items-center gap-6 flex-1"><div className="relative w-full max-w-md"><span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span><input className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:bg-white transition-all" placeholder="Search school admins by name, email or school..." type="text" value={c} onChange={R => m(R.target.value)} /></div></div></header><div className="flex-1 overflow-y-auto p-8 space-y-8"><div className="grid grid-cols-1 md:grid-cols-3 gap-6"><div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-sm font-medium text-slate-500 dark:text-slate-400">School Admins</p><h3 className="text-2xl font-bold mt-1">{j ? "--" : le}</h3></div><div className="p-2 bg-primary/10 rounded-lg text-primary"><span className="material-symbols-outlined">groups</span></div></div><p className="text-sm text-green-600 font-medium mt-4 flex items-center gap-1"><span className="material-symbols-outlined text-sm">trending_up</span>{" "}{j ? "Loading" : "Live total"}</p></div><div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-sm font-medium text-slate-500 dark:text-slate-400">Active Now</p><h3 className="text-2xl font-bold mt-1">{j ? "--" : U}</h3></div><div className="p-2 bg-green-500/10 rounded-lg text-green-600"><span className="material-symbols-outlined">bolt</span></div></div><p className="text-sm text-green-600 font-medium mt-4 flex items-center gap-1"><span className="material-symbols-outlined text-sm">trending_up</span>{" "}{j ? "Loading" : "Active accounts"}</p></div><div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-sm font-medium text-slate-500 dark:text-slate-400">New This Week</p><h3 className="text-2xl font-bold mt-1">{j ? "--" : X}</h3></div><div className="p-2 bg-orange-500/10 rounded-lg text-orange-600"><span className="material-symbols-outlined">person_celebrate</span></div></div><p className="text-sm text-green-600 font-medium mt-4 flex items-center gap-1"><span className="material-symbols-outlined text-sm">trending_up</span>{" "}{j ? "Loading" : "Created in 7 days"}</p></div></div><div className="flex gap-4"><div className="relative"><VeComponent className="appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-4 pr-10 py-2 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer" value={value} onChange={R => x(R.target.value)}><option value="">Select School</option>{r.map(R => <option value={R.id} key={R.id}>{R.school_name}</option>)}</VeComponent><span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">expand_more</span></div><button className="ml-auto text-sm font-medium text-slate-500 hover:text-primary transition-colors flex items-center gap-2"><span className="material-symbols-outlined text-lg">filter_list</span>More Filters</button></div><div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"><table className="w-full text-left"><thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800"><tr><th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">School Admin</th><th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Email</th><th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Assigned School</th><th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Status</th><th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-200 dark:divide-slate-800">{ee.length === 0 ? <tr><td className="px-6 py-10 text-center text-sm text-slate-500" colSpan={5}>{j ? "Loading school admins..." : "No school admins match your filters."}</td></tr> : ee.map(R => <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors" key={R.id}><td className="px-6 py-4"><div className="flex items-center gap-3"><div className="size-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center"><span className="material-symbols-outlined text-slate-400">person</span></div><span className="text-sm font-semibold">{R.displayName}</span></div></td><td className="px-6 py-4 text-sm text-slate-500">{R.email || "--"}</td><td className="px-6 py-4 text-sm">{R.schoolName}</td><td className="px-6 py-4"><label className="relative inline-flex items-center cursor-pointer"><input className="sr-only peer" type="checkbox" checked={!!R.status} onChange={() => P(R)} disabled={N === R.id} /><div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" /></label></td><td className="px-6 py-4 text-right"><div className="flex justify-end gap-2"><button className="p-1 hover:text-primary transition-colors" onClick={() => B(R)}><span className="material-symbols-outlined text-lg">edit</span></button><button className="p-1 hover:text-red-500 transition-colors" onClick={() => z(R.id)}><span className="material-symbols-outlined text-lg">delete</span></button></div></td></tr>)}</tbody></table>{isEditModalOpen && user && <L_ setIsEditModalOpen={setIsEditModalOpen} isEditModalOpen={isEditModalOpen} user={user} schools={r} onSave={onSave} onCancel={() => {
            setIsEditModalOpen(false);
            O(null);
          }} />}<Rt page={Math.min(p, Math.max(1, Math.ceil(V.length / pageSize)))} pageSize={pageSize} total={V.length} onPage={onPage} onPageSize={R => {
            b(R);
            onPage(1);
          }} noun="users" /></div></div></main><ToastContainer position="top-right" autoClose={4e3} hideProgressBar={true} newestOnTop={false} closeOnClick={false} rtl={false} pauseOnFocusLoss={true} draggable={true} pauseOnHover={true} theme="colored" /></>;
};
