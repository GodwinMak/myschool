// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export const lb = a => {
  switch (a?.role) {
    case "ADMIN":
      return a?.school && a.school.setup_completed === false ? "/configuration" : "/admin-dashboard";
    case "TEACHER":
      return "/admin-dashboard";
    case "PARENT":
      return "/parent-dashboard";
    default:
      return "/login";
  }
};

export const v_ = a => {
  if (a?.role !== "ADMIN" || !a.school) {
    return;
  }
  localStorage.setItem("school", JSON.stringify(a.school));
  const n = a.school;
  if (n.district && n.reg_number) {
    try {
      const r = JSON.parse(localStorage.getItem("configProgress") || "{}");
      localStorage.setItem("configProgress", JSON.stringify({
        ...r,
        school: true
      }));
    } catch {}
  }
};

export const j_ = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const LoginPage = () => {
  const a = useNavigate();
  const [n, r] = React.useState({
    email: "",
    password: ""
  });
  const [o, c] = React.useState(false);
  const m = () => {
    c(!o);
  };
  const [h, x] = React.useState("");
  const [p, g] = React.useState(false);
  const y = async b => {
    if (b.preventDefault(), x(""), !n.email || !n.password) {
      x("Enter your email and password.");
      return;
    }
    g(true);
    try {
      const j = await axios.post(`${j_}/api/auth/login`, n);
      if (j.data.admin && j.data.token) {
        localStorage.removeItem("user");
        localStorage.removeItem("school");
        localStorage.setItem("admin", JSON.stringify(j.data.admin));
        localStorage.setItem("token", j.data.token);
        localStorage.removeItem("mustChangePassword");
        a("/system-admin-dashboard", {
          replace: true
        });
        return;
      }
      if (!j.data.user) {
        x("Sign in failed. Please try again.");
        return;
      }
      localStorage.removeItem("admin");
      const C = j.data.user;
      if (localStorage.setItem("user", JSON.stringify(C)), localStorage.setItem("token", j.data.token), v_(C), j.data.must_change_password) {
        localStorage.setItem("mustChangePassword", "1");
        a("/set-password", {
          replace: true
        });
        return;
      }
      localStorage.removeItem("mustChangePassword");
      const N = lb(C);
      if (N === "/login") {
        x("Your account type cannot sign in here yet.");
      } else {
        a(N);
      }
    } catch (j) {
      const C = j.response?.status;
      if (C === 403 && j.response?.data?.message) {
        x(j.response.data.message);
      } else {
        x(C === 401 ? "Wrong email or password." : "Could not reach the server. Check your connection and try again.");
      }
    } finally {
      g(false);
    }
  };
  return <><div className="bg-background-light dark:bg-background-dark text-[#111318] dark:text-white h-screen flex overflow-hidden font-display"><div className="hidden lg:flex lg:w-1/2 relative bg-primary/5 overflow-hidden flex-col justify-end p-12"><div className="absolute inset-0 z-0 bg-cover bg-center" data-alt="Modern university library students studying" style={{
          backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDWVOd-LHMlM8awO7wNRuxbus8rFeqEjLGAtpD4-LqODXnVY34FseyYEVhCLdot5WGcE9FI8qY4b2exDDjD4sf2y5YqvxmIrplyoOjSHTlg3jKB0PfjcXppSaEfUx4fLbQJnr3w8JyENwXqTl3ids0qP1Cku3H3qn0FaEMpSL7Lqk0tZqi_A8AY5M0sWAPuDn5-IOTgjPzI_ozQzP1AZgJ3OYeeDi3qk-La4Qe44TYy3QdFCg2qiKPLss4aZIvkqFaPIu1qHs-KAec")'
        }}><div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-primary/40 mix-blend-multiply" /></div><div className="relative z-10 text-white max-w-lg mb-8"><div className="inline-flex items-center gap-2 mb-6 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10"><span className="material-symbols-outlined text-[20px]">school</span><span className="text-sm font-medium">MYSCHOOL Education Platform</span></div><h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-4">Empowering Education, Connecting Communities.</h1><p className="text-lg text-white/90 font-light leading-relaxed">Streamline school management, enhance communication between parents and teachers, and focus on what matters most: student success.</p></div><div className="absolute top-0 right-0 p-12 opacity-20"><svg fill="none" height={120} viewBox="0 0 100 100" width={120} xmlns="http://www.w3.org/2000/svg"><circle cx={50} cy={50} r={40} stroke="white" strokeWidth={2} /><path d="M50 10V90M10 50H90" stroke="white" strokeWidth={2} /></svg></div></div><div className="w-full lg:w-1/2 flex flex-col h-full bg-white dark:bg-gray-900 overflow-y-auto"><div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 lg:px-20 xl:px-24"><div className="w-full max-w-[480px] space-y-8"><Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary transition-colors"><span className="material-symbols-outlined text-[18px]">arrow_back</span>Back to home</Link><div className="lg:hidden flex justify-center mb-6"><div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white"><span className="material-symbols-outlined text-[32px]">school</span></div></div><div className="text-center lg:text-left space-y-2"><div className="hidden lg:flex items-center gap-3 mb-6"><div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-primary/30"><span className="material-symbols-outlined text-[24px]">school</span></div><span className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">MYSCHOOL</span></div><h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Welcome back</h2><p className="text-gray-500 dark:text-gray-400">Please enter your details to sign in.</p></div><form onSubmit={y} className="space-y-5"><div className="space-y-1.5"><label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="email">Email address</label><div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><span className="material-symbols-outlined text-[20px]">mail</span></div><input className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors sm:text-sm" id="email" placeholder="name@example.com" name="email" value={n.email} onChange={b => r({
                    ...n,
                    email: b.target.value
                  })} type="email" /></div></div><div className="space-y-1.5"><label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="password">Password</label><div className="relative group"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><span className="material-symbols-outlined text-[20px]">lock</span></div><input className="block w-full pl-10 pr-10 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors sm:text-sm" id="password" placeholder="••••••••" name="password" value={n.password} onChange={b => r({
                    ...n,
                    password: b.target.value
                  })} type={o ? "text" : "password"} /><button className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer" type="button" onClick={m}><span className="material-symbols-outlined text-[20px]">{o ? "visibility_off" : "visibility"}</span></button></div></div><div className="flex items-center justify-between"><div className="flex items-center"><input className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded cursor-pointer" id="remember-me" name="remember-me" type="checkbox" /><label className="ml-2 block text-sm text-gray-500 dark:text-gray-400 cursor-pointer" htmlFor="remember-me">Remember me</label></div><div className="text-sm"><a className="font-medium text-primary hover:text-primary/80 transition-colors" href="#">Forgot password?</a></div></div>{h && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{h}</div>}<button disabled={p} className="w-full flex justify-center items-center gap-2 py-3 px-4 disabled:opacity-60 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all shadow-primary/20" type="submit">{p ? "Signing in…" : "Sign in"}<span className="material-symbols-outlined text-[18px]">arrow_forward</span></button></form><div className="pt-2 text-center"><p className="text-sm text-gray-500 dark:text-gray-400">Want MYSCHOOL for your school?{" "}<Link className="font-medium text-primary hover:text-primary/80 transition-colors" to="/#demo">Book a demo</Link></p></div></div><div className="mt-auto pt-10 text-center w-full"><p className="text-xs text-gray-400 dark:text-gray-500">© 2026 MYSCHOOL. All rights reserved.</p></div></div></div></div></>;
};
