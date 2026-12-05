// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ToastContainer } from "react-toastify";

export const mo = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const SystemAdminDashboardSettingsPage = () => {
  const a = useNavigate();
  const [n, r] = React.useState({
    username: "",
    email: ""
  });
  const [o, c] = React.useState({
    current: "",
    next: "",
    confirm: ""
  });
  const [m, h] = React.useState(true);
  const [x, p] = React.useState(false);
  const [g, y] = React.useState(false);
  const [b, j] = React.useState(false);
  const [C, N] = React.useState(false);
  const [w] = React.useState(false);
  const [_] = React.useState(false);
  React.useEffect(() => {
    (async () => {
      try {
        const S = localStorage.getItem("token");
        const V = (await axios.get(`${mo}/api/system-admin/me`, {
          headers: {
            Authorization: S ? `Bearer ${S}` : ""
          }
        }))?.data?.admin;
        r({
          username: V?.username || "",
          email: V?.email || ""
        });
      } catch (S) {
        toast.error(S?.response?.data?.message || "Failed to load admin profile");
      } finally {
        h(false);
      }
    })();
  }, []);
  const T = async () => {
    try {
      p(true);
      const B = localStorage.getItem("token");
      await axios.patch(`${mo}/api/system-admin/profile`, n, {
        headers: {
          Authorization: B ? `Bearer ${B}` : ""
        }
      });
      toast.success("Profile updated successfully");
    } catch (B) {
      toast.error(B?.response?.data?.message || "Failed to update profile");
    } finally {
      p(false);
    }
  };
  const k = async () => {
    if (!o.current || !o.next || !o.confirm) {
      toast.error("Please complete all password fields");
      return;
    }
    if (o.next.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (o.next !== o.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      y(true);
      const B = localStorage.getItem("token");
      await axios.patch(`${mo}/api/system-admin/password`, {
        current_password: o.current,
        new_password: o.next
      }, {
        headers: {
          Authorization: B ? `Bearer ${B}` : ""
        }
      });
      toast.success("Password updated successfully");
      c({
        current: "",
        next: "",
        confirm: ""
      });
    } catch (B) {
      toast.error(B?.response?.data?.message || "Failed to update password");
    } finally {
      y(false);
    }
  };
  const O = async () => {
    if (window.confirm("Deactivate your account? You will be signed out.")) {
      try {
        j(true);
        const S = localStorage.getItem("token");
        await axios.patch(`${mo}/api/system-admin/deactivate`, {}, {
          headers: {
            Authorization: S ? `Bearer ${S}` : ""
          }
        });
        localStorage.removeItem("token");
        a("/");
      } catch (S) {
        toast.error(S?.response?.data?.message || "Failed to deactivate account");
      } finally {
        j(false);
      }
    }
  };
  return <><main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-6 md:p-10"><div className=" mx-auto space-y-8"><div><h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Admin Settings</h1><p className="text-slate-500 dark:text-slate-400 mt-2">Manage your account credentials, security preferences, and system access.</p></div><div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"><div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center gap-3"><span className="material-symbols-outlined text-primary">person</span><h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Account Information</h2></div><div className="p-6"><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div className="flex flex-col gap-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Username</label><input className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" placeholder="Enter username" type="text" value={n.username} onChange={B => r(S => ({
                  ...S,
                  username: B.target.value
                }))} disabled={m} /></div><div className="flex flex-col gap-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label><input className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" placeholder="Enter email" type="email" value={n.email} onChange={B => r(S => ({
                  ...S,
                  email: B.target.value
                }))} disabled={m} /></div></div><div className="mt-8 flex justify-end"><button className="bg-primary hover:bg-primary/90 text-white font-semibold py-2.5 px-6 rounded-lg transition-all flex items-center gap-2 disabled:opacity-60" onClick={T} disabled={x || m}><span className="material-symbols-outlined text-[20px]">save</span>{x ? "Saving..." : "Save Changes"}</button></div></div></div><div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"><div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center gap-3"><span className="material-symbols-outlined text-primary">shield</span><h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Security</h2></div><div className="p-6"><div className="grid grid-cols-1 gap-6 max-w-xl"><div className="flex flex-col gap-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Current Password</label><div className="relative"><input className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" placeholder="••••••••" type={C ? "text" : "password"} value={o.current} onChange={B => c(S => ({
                    ...S,
                    current: B.target.value
                  }))} /><button className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" onClick={() => N(B => !B)} type="button"><span className="material-symbols-outlined text-[20px]">{C ? "visibility" : "visibility_off"}</span></button></div></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div className="flex flex-col gap-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">New Password</label><input className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" placeholder="Minimum 8 characters" type={w ? "text" : "password"} value={o.next} onChange={B => c(S => ({
                    ...S,
                    next: B.target.value
                  }))} /></div><div className="flex flex-col gap-2"><label className="text-sm font-medium text-slate-700 dark:text-slate-300">Confirm New Password</label><input className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" placeholder="Confirm password" type={_ ? "text" : "password"} value={o.confirm} onChange={B => c(S => ({
                    ...S,
                    confirm: B.target.value
                  }))} /></div></div><div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700 flex gap-3"><span className="material-symbols-outlined text-slate-400">info</span><p className="text-xs text-slate-500 dark:text-slate-400">Strong passwords should include a mix of letters, numbers, and special characters. Your password must be at least 8 characters long.</p></div></div><div className="mt-8 flex justify-end"><button className="bg-primary hover:bg-primary/90 text-white font-semibold py-2.5 px-6 rounded-lg transition-all flex items-center gap-2 disabled:opacity-60" onClick={k} disabled={g}><span className="material-symbols-outlined text-[20px]">lock_reset</span>{g ? "Updating..." : "Update Password"}</button></div></div></div><div className="bg-white dark:bg-slate-900 rounded-xl border border-red-100 dark:border-red-900/30 overflow-hidden"><div className="px-6 py-4 border-b border-red-50 dark:border-red-900/20 bg-red-50/50 dark:bg-red-900/10 flex items-center gap-3"><span className="material-symbols-outlined text-red-500">dangerous</span><h2 className="text-lg font-semibold text-red-900 dark:text-red-400">Danger Zone</h2></div><div className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"><div><h3 className="font-medium text-slate-900 dark:text-slate-100">Deactivate Admin Account</h3><p className="text-sm text-slate-500 dark:text-slate-400">Temporary disable your access to the system management tools.</p></div><button className="border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium py-2 px-4 rounded-lg transition-all disabled:opacity-60" onClick={O} disabled={b}>{b ? "Deactivating..." : "Deactivate Account"}</button></div></div></div></main><ToastContainer position="top-right" autoClose={4e3} hideProgressBar={true} newestOnTop={false} closeOnClick={false} rtl={false} pauseOnFocusLoss={true} draggable={true} pauseOnHover={true} theme="colored" /></>;
};
