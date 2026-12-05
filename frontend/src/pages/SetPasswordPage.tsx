// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { lb } from "./LoginPage";

export const lk = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const SetPasswordPage = () => {
  const a = useNavigate();
  const [n, r] = React.useState({
    current: "",
    next: "",
    confirm: ""
  });
  const [o, c] = React.useState(false);
  const [m, h] = React.useState("");
  const [x, p] = React.useState(false);
  const g = async j => {
    if (j.preventDefault(), h(""), n.next.length < 8) {
      return h("The new password must be at least 8 characters.");
    }
    if (n.next !== n.confirm) {
      return h("The two new passwords do not match.");
    }
    if (n.next === n.current) {
      return h("Choose a password different from the temporary one.");
    }
    p(true);
    try {
      const C = localStorage.getItem("token");
      await axios.post(`${lk}/api/auth/change-my-password`, {
        current_password: n.current,
        new_password: n.next
      }, {
        headers: {
          Authorization: C ? `Bearer ${C}` : ""
        }
      });
      localStorage.removeItem("mustChangePassword");
      let N = null;
      try {
        N = JSON.parse(localStorage.getItem("user") || "null");
      } catch {}
      a(lb(N), {
        replace: true
      });
    } catch (C) {
      h(C.response?.data?.message || "Could not change the password. Try again.");
    } finally {
      p(false);
    }
  };
  const y = "block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors sm:text-sm";
  const b = (j, C, N, w) => <div className="space-y-1.5"><label className="text-sm font-medium text-gray-700" htmlFor={j}>{C}</label><div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><span className="material-symbols-outlined text-[20px]">{N}</span></div><input id={j} type={o ? "text" : "password"} autoComplete={w} className={y} value={n[j]} onChange={_ => r({
        ...n,
        [j]: _.target.value
      })} /></div></div>;
  return <div className="font-display flex min-h-screen items-center justify-center bg-background-light px-4"><div className="w-full max-w-[460px] rounded-2xl border border-gray-100 bg-white p-8 shadow-xl shadow-slate-900/5"><div className="mb-6 flex items-center gap-3"><div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-primary/30"><span className="material-symbols-outlined text-[24px]">lock_reset</span></div><span className="text-2xl font-bold tracking-tight text-gray-900">MYSCHOOL</span></div><h1 className="text-2xl font-bold text-gray-900">Choose your password</h1><p className="mt-1 text-sm text-gray-500">You signed in with a temporary password. Set your own to continue.</p><form onSubmit={g} className="mt-6 space-y-5">{b("current", "Temporary password", "key", "current-password")}{b("next", "New password", "lock", "new-password")}{b("confirm", "Confirm new password", "lock", "new-password")}<label className="flex cursor-pointer items-center gap-2 text-sm text-gray-500"><input type="checkbox" checked={o} onChange={j => c(j.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />Show passwords</label>{m && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{m}</div>}<button type="submit" disabled={x} className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition hover:bg-primary/90 disabled:opacity-60">{x ? "Saving…" : "Save and continue"}</button></form></div></div>;
};
