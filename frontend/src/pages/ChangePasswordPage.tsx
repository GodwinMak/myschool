// @ts-nocheck
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import * as React from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { ToastContainer } from "react-toastify";

export const hk = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const ChangePasswordPage = () => {
  const a = useNavigate();
  const [n] = useSearchParams();
  const [r, o] = React.useState("");
  const [c, m] = React.useState("");
  const [h, x] = React.useState("");
  const [p, g] = React.useState("");
  const [y, b] = React.useState(false);
  const [j, C] = React.useState(false);
  const [N, w] = React.useState(false);
  React.useEffect(() => {
    const S = n.get("email") || "";
    o(S);
    m(n.get("token") || "");
  }, [n]);
  const _ = React.useMemo(() => {
    let S = 0;
    if (h.length >= 8) {
      S += 1;
    }
    if (/[A-Z]/.test(h)) {
      S += 1;
    }
    if (/[0-9]/.test(h)) {
      S += 1;
    }
    if (/[^A-Za-z0-9]/.test(h)) {
      S += 1;
    }
    return S;
  }, [h]);
  const T = ["Weak", "Fair", "Good", "Strong"][Math.max(0, _ - 1)];
  const k = ["w-1/4", "w-2/4", "w-3/4", "w-full"][Math.max(0, _ - 1)];
  const O = ["bg-yellow-400", "bg-amber-400", "bg-emerald-400", "bg-emerald-500"][Math.max(0, _ - 1)];
  const B = async S => {
    if (S.preventDefault(), !r || !c) {
      toast.error("This link is incomplete. Please use the link from your email, or ask an admin for a new one.");
      return;
    }
    if (!h || !p) {
      toast.error("Please fill in both password fields");
      return;
    }
    if (h !== p) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      w(true);
      await axios.post(`${hk}/api/auth/change-password`, {
        email: r,
        password: h,
        token: c
      });
      toast.success("Password updated. Please log in.");
      setTimeout(() => a("/login"), 1200);
    } catch (M) {
      toast.error(M?.response?.data?.message || "Failed to update password");
    } finally {
      w(false);
    }
  };
  return <div className="bg-background-light dark:bg-background-dark font-display text-slate-custom dark:text-gray-300 min-h-screen flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8"><div className="sm:mx-auto sm:w-full sm:max-w-md"><div className="flex justify-center items-center gap-3 mb-8"><div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/30">S</div><span className="font-bold text-2xl text-gray-900 dark:text-white tracking-tight">MYSCHOOL</span></div><div className="bg-surface-light dark:bg-surface-dark py-8 px-4 shadow-xl shadow-gray-200/50 dark:shadow-none rounded-2xl sm:px-10 border border-gray-100 dark:border-gray-800"><div className="sm:mx-auto sm:w-full sm:max-w-md mb-6 text-center"><h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create Your Password</h2><p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Your email has been verified. Please set a strong password to secure your admin account.</p></div><form action="#" className="space-y-6" method="POST" onSubmit={B}><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="email">Email</label><div className="mt-1 relative rounded-md shadow-sm"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><span className="material-symbols-outlined text-gray-400 text-lg">mail</span></div><input className="appearance-none block w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-800 dark:text-white transition-colors" id="email" name="email" placeholder="Enter email" type="email" value={r} onChange={S => o(S.target.value)} /></div></div><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="password">New Password</label><div className="mt-1 relative rounded-md shadow-sm"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><span className="material-symbols-outlined text-gray-400 text-lg">lock</span></div><input className="appearance-none block w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-800 dark:text-white transition-colors" id="password" name="password" placeholder="Enter new password" required={true} type={y ? "text" : "password"} value={h} onChange={S => x(S.target.value)} /><button className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" type="button" onClick={() => b(S => !S)}><span className="material-symbols-outlined text-lg">{y ? "visibility_off" : "visibility"}</span></button></div></div><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="confirm_password">Confirm New Password</label><div className="mt-1 relative rounded-md shadow-sm"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><span className="material-symbols-outlined text-gray-400 text-lg">lock_reset</span></div><input className="appearance-none block w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-800 dark:text-white transition-colors" id="confirm_password" name="confirm_password" placeholder="Confirm new password" required={true} type={j ? "text" : "password"} value={p} onChange={S => g(S.target.value)} /><button className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" type="button" onClick={() => C(S => !S)}><span className="material-symbols-outlined text-lg">{j ? "visibility_off" : "visibility"}</span></button></div></div><div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-100 dark:border-gray-700"><h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Password Strength</h4><div className="space-y-2"><div className="flex items-center text-sm text-gray-500 dark:text-gray-400"><span className="material-symbols-outlined text-base mr-2 text-gray-400">check_circle_outline</span>At least 8 characters</div><div className="flex items-center text-sm text-gray-500 dark:text-gray-400"><span className="material-symbols-outlined text-base mr-2 text-success">check_circle</span>One uppercase letter</div><div className="flex items-center text-sm text-gray-500 dark:text-gray-400"><span className="material-symbols-outlined text-base mr-2 text-gray-400">check_circle_outline</span>One number</div><div className="flex items-center text-sm text-gray-500 dark:text-gray-400"><span className="material-symbols-outlined text-base mr-2 text-gray-400">check_circle_outline</span>{"One special symbol (!@#$%^&*)"}</div></div><div className="mt-4 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5"><div className={`${O} h-1.5 rounded-full ${k} transition-all duration-300`} /></div><p className="mt-1 text-xs text-yellow-500 font-medium text-right">{T}</p></div><div><button className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200 shadow-primary/30" type="submit" disabled={N}>{N ? "Saving..." : "Save and Login"}</button></div></form></div><div className="mt-8 text-center"><p className="text-xs text-gray-500 dark:text-gray-400">© 2023 MYSCHOOL. All rights reserved.<a className="text-primary hover:text-primary-700 ml-1" href="#">Privacy Policy</a><span className="mx-1">·</span><a className="text-primary hover:text-primary-700" href="#">Terms of Service</a></p></div></div><ToastContainer position="top-right" autoClose={4e3} hideProgressBar={true} newestOnTop={false} closeOnClick={false} rtl={false} pauseOnFocusLoss={true} draggable={true} pauseOnHover={true} theme="colored" /></div>;
};
