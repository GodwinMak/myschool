// @ts-nocheck
import { useNavigate } from "react-router-dom";
import * as React from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { ToastContainer } from "react-toastify";
import { VeComponent } from "./LandingPage";

export const No = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const ClassFeesPage = () => {
  const a = useNavigate();
  const n = JSON.parse(localStorage.getItem("school") || "null");
  const r = Array.isArray(n?.school_levels) ? n.school_levels : [];
  const o = r.includes("PRIMARY");
  const c = r.includes("O-Level");
  const m = r.includes("A-Level");
  const h = React.useMemo(() => {
    const q = [];
    if (o) {
      q.push({
        label: "Grade",
        value: "GRADE"
      });
    }
    if (c || m) {
      q.push({
        label: "Form",
        value: "FORM"
      });
    }
    return q;
  }, [o, c, m]);
  const x = h[0]?.value || "GRADE";
  const [p, g] = React.useState(x);
  const [y, b] = React.useState("");
  const [j, C] = React.useState([]);
  const [N, w] = React.useState([]);
  const [_, T] = React.useState(false);
  const [k, O] = React.useState(null);
  const [B, S] = React.useState(x);
  const [M, V] = React.useState("");
  const ee = h.length ? h : [{
    label: "Grade",
    value: "GRADE"
  }, {
    label: "Form",
    value: "FORM"
  }];
  const le = () => {
    const q = y.trim();
    if (!q) {
      toast.error("Please enter a level number");
      return;
    }
    const Q = j.some(te => te.prefix === p && String(te.level_number).trim() === q);
    const he = N.some(te => te.prefix === p && String(te.level_number).trim() === q);
    if (Q || he) {
      toast.error("This level already exists for the selected prefix");
      return;
    }
    const H = {
      id: crypto.randomUUID(),
      prefix: p,
      level_number: q,
      saved: false
    };
    C(te => [...te, H]);
    b("");
  };
  const U = async q => {
    if (!n?.id) {
      toast.error("School ID is missing. Please create a school first.");
      return;
    }
    try {
      const Q = localStorage.getItem("token");
      let he = q.class_level_id;
      if (!he) {
        he = (await axios.post(`${No}/api/class-level/create`, {
          school_id: n.id,
          prefix: q.prefix,
          level_number: Number(q.level_number)
        }, {
          headers: {
            Authorization: Q ? `Bearer ${Q}` : ""
          }
        })).data.classLevel?.id;
      }
      C(H => H.filter(te => te.id !== q.id));
      await P();
      toast.success("Class level saved");
      const ge = JSON.parse(localStorage.getItem("configProgress") || "{}");
      localStorage.setItem("configProgress", JSON.stringify({
        ...ge,
        classFees: true
      }));
      window.dispatchEvent(new Event("config-progress"));
    } catch (Q) {
      console.error("Error:", Q.response || Q);
      toast.error(Q.response?.data?.message || "Failed to save level");
    }
  };
  const X = async () => {
    if (!n?.id) {
      toast.error("School ID is missing. Please create a school first.");
      return;
    }
    const q = new Set(N.map(he => `${he.prefix}:${String(he.level_number).trim()}`));
    const Q = new Set();
    for (const he of j) {
      const ge = `${he.prefix}:${String(he.level_number).trim()}`;
      if (q.has(ge) || Q.has(ge)) {
        toast.error("Duplicate prefix + level found. Please fix before saving all.");
        return;
      }
      Q.add(ge);
    }
    try {
      const he = localStorage.getItem("token");
      await axios.post(`${No}/api/class-level/bulk`, {
        school_id: n.id,
        class_levels: j.map(H => ({
          prefix: H.prefix,
          level_number: Number(H.level_number)
        }))
      }, {
        headers: {
          Authorization: he ? `Bearer ${he}` : ""
        }
      });
      C([]);
      await P();
      toast.success("All levels saved. Next: grading scale.", {
        autoClose: 1500
      });
      const ge = JSON.parse(localStorage.getItem("configProgress") || "{}");
      localStorage.setItem("configProgress", JSON.stringify({
        ...ge,
        classFees: true
      }));
      window.dispatchEvent(new Event("config-progress"));
      setTimeout(() => a("/configuration/grading-scale"), 1500);
    } catch (he) {
      console.error("Error:", he.response || he);
      toast.error(he.response?.data?.message || "Failed to save all levels");
    }
  };
  const P = async () => {
    if (n?.id) {
      try {
        const q = localStorage.getItem("token");
        const he = ((await axios.get(`${No}/api/class-level/with-fees/${n.id}`, {
          headers: {
            Authorization: q ? `Bearer ${q}` : ""
          }
        })).data.classLevels || []).map(te => ({
          id: te.id,
          prefix: te.prefix,
          level_number: te.level_number
        }));
        if (he.length > 0) {
          const te = JSON.parse(localStorage.getItem("configProgress") || "{}");
          localStorage.setItem("configProgress", JSON.stringify({
            ...te,
            classFees: true
          }));
          window.dispatchEvent(new Event("config-progress"));
        }
        const ge = {
          GRADE: 0,
          FORM: 1
        };
        const H = he.sort((te, I) => {
          const D = ge[te.prefix] - ge[I.prefix];
          return D !== 0 ? D : te.level_number - I.level_number;
        });
        w(H);
      } catch (q) {
        console.error("Error:", q.response || q);
        toast.error(q.response?.data?.message || "Failed to load class levels");
      }
    }
  };
  const A = q => {
    if (O(q), q.type === "saved") {
      const Q = N.find(he => he.id === q.id);
      if (!Q) {
        return;
      }
      S(Q.prefix);
      V(String(Q.level_number));
    } else {
      const Q = j.find(he => he.id === q.id);
      if (!Q) {
        return;
      }
      S(Q.prefix);
      V(String(Q.level_number));
    }
    T(true);
  };
  const z = () => {
    T(false);
    O(null);
  };
  const R = (q, Q) => {
    const he = Q.trim();
    const ge = N.some(te => k?.type === "saved" && te.id === k.id ? false : te.prefix === q && String(te.level_number).trim() === he);
    const H = j.some(te => k?.type === "draft" && te.id === k.id ? false : te.prefix === q && String(te.level_number).trim() === he);
    return ge || H;
  };
  const $ = async () => {
    if (!k) {
      return;
    }
    const q = M.trim();
    if (!q) {
      toast.error("Please enter a level number");
      return;
    }
    if (R(B, q)) {
      toast.error("This level already exists for the selected prefix");
      return;
    }
    if (k.type === "draft") {
      C(Q => Q.map(he => he.id === k.id ? {
        ...he,
        prefix: B,
        level_number: q,
        saved: false
      } : he));
      z();
      return;
    }
    if (!n?.id) {
      toast.error("School ID is missing. Please create a school first.");
      return;
    }
    try {
      const Q = localStorage.getItem("token");
      await axios.put(`${No}/api/class-level/update/${k.id}`, {
        prefix: B,
        level_number: Number(q)
      }, {
        headers: {
          Authorization: Q ? `Bearer ${Q}` : ""
        }
      });
      await P();
      z();
      toast.success("Class level updated");
    } catch (Q) {
      console.error("Error:", Q.response || Q);
      toast.error(Q.response?.data?.message || "Failed to update class level");
    }
  };
  React.useEffect(() => {
    P();
  }, [n?.id]);
  return <><main className="flex-1 p-6 max-w-7xl mx-auto w-full"><header className="mb-8"><nav className="flex text-sm text-slate-500 dark:text-slate-400 mb-2"><a className="hover:text-primary transition-colors" href="#">Configuration</a><span className="mx-2">/</span><span className="text-slate-800 dark:text-white font-medium">Class Level Setup</span></nav><div className="flex flex-col md:flex-row md:items-end justify-between gap-4"><div><h1 className="text-3xl font-bold text-slate-900 dark:text-white">Class Level Setup</h1><p className="text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">Add the class levels your school teaches, such as Grade 1 to Grade 7 or Form 1 to Form 4.</p></div><div className="flex items-center gap-3"><button className="flex items-center gap-2 px-4 py-2.5 bg-surface-light dark:bg-surface-dark border border-neutral-border-light dark:border-neutral-border-dark rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"><span className="material-symbols-outlined text-primary text-base">download</span>Export List</button></div></div></header><section className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 shadow-sm border border-neutral-border-light dark:border-neutral-border-dark mb-8"><div className="flex flex-col lg:flex-row gap-6 items-end"><div className="flex-1 w-full grid grid-cols-1 md:grid-cols-12 gap-4"><div className="md:col-span-6"><label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Class Prefix</label><div className="relative"><VeComponent className="w-full bg-background-light dark:bg-background-dark border border-neutral-border-light dark:border-neutral-border-dark rounded-lg px-4 py-2.5 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none cursor-pointer" value={p} onChange={q => g(q.target.value)}>{h.map(q => <option value={q.value} key={q.value}>{q.label}</option>)}</VeComponent><span className="material-symbols-outlined absolute right-3 top-2.5 text-slate-400 pointer-events-none">expand_more</span></div></div><div className="md:col-span-6"><label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Level Number</label><input className="w-full bg-background-light dark:bg-background-dark border border-neutral-border-light dark:border-neutral-border-dark rounded-lg px-4 py-2.5 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-shadow" placeholder="e.g. 1" type="number" value={y} onChange={q => b(q.target.value)} /></div></div><button className="w-full lg:w-auto px-6 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 whitespace-nowrap" onClick={le}><span className="material-symbols-outlined text-sm">add</span>Create Level</button></div></section><div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4"><div className="relative w-full sm:w-72 group"><span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 group-focus-within:text-primary transition-colors">search</span><input className="w-full pl-10 bg-white dark:bg-surface-dark border border-neutral-border-light dark:border-neutral-border-dark rounded-lg py-2.5 text-sm focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all shadow-sm" placeholder="Search class levels..." type="text" /></div><div className="flex items-center gap-3 w-full sm:w-auto"><div className="flex items-center gap-2 bg-white dark:bg-surface-dark border border-neutral-border-light dark:border-neutral-border-dark rounded-lg p-1"><button className="p-1.5 rounded bg-primary/10 text-primary"><span className="material-symbols-outlined text-sm">grid_view</span></button><button className="p-1.5 rounded hover:bg-background-light dark:hover:bg-slate-800 text-slate-400 transition-colors"><span className="material-symbols-outlined text-sm">view_list</span></button></div><VeComponent className="bg-transparent text-sm font-medium text-slate-600 dark:text-slate-300 border-none outline-none cursor-pointer hover:text-primary transition-colors"><option>Sort by Level (Low-High)</option><option>Status: Pending</option></VeComponent></div></div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-24">{N.map(q => <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-neutral-border-light dark:border-neutral-border-dark p-5 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden" key={q.id}><div className="absolute top-0 left-0 w-1 h-full bg-primary" /><div className="flex justify-between items-start mb-4"><div><h3 className="text-lg font-bold text-slate-800 dark:text-white">{q.prefix === "GRADE" ? "Grade" : "Form"}{" "}{q.level_number}</h3><span className="inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800"><span className="w-1.5 h-1.5 rounded-full bg-green-500" />Saved</span></div><button className="text-slate-400 hover:text-primary transition-colors p-1 rounded-full hover:bg-background-light dark:hover:bg-slate-800" onClick={() => A({
              type: "saved",
              id: q.id
            })} type="button"><span className="material-symbols-outlined text-lg">more_vert</span></button></div><div className="flex justify-end pt-2 border-t border-neutral-border-light dark:border-neutral-border-dark"><span className="text-xs text-slate-400 pr-2 py-1.5">Use the menu to edit</span></div></div>)}{j.map(q => <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-neutral-border-light dark:border-neutral-border-dark p-5 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden" key={q.id}><div className={`absolute top-0 left-0 w-1 h-full ${q.saved ? "bg-primary" : "bg-slate-300 dark:bg-slate-600"}`} /><div className="flex justify-between items-start mb-4"><div><h3 className="text-lg font-bold text-slate-800 dark:text-white">{q.prefix === "GRADE" ? "Grade" : "Form"}{" "}{q.level_number}</h3><span className={`inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full text-xs font-medium border ${q.saved ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700"}`}><span className={`w-1.5 h-1.5 rounded-full ${q.saved ? "bg-green-500" : "bg-slate-400"}`} />{q.saved ? "Saved" : "Draft"}</span></div><button className="text-slate-400 hover:text-primary transition-colors p-1 rounded-full hover:bg-background-light dark:hover:bg-slate-800" onClick={() => A({
              type: "draft",
              id: q.id
            })} type="button"><span className="material-symbols-outlined text-lg">more_vert</span></button></div><div className="flex justify-end pt-2 border-t border-neutral-border-light dark:border-neutral-border-dark"><button className="text-sm text-primary font-medium hover:text-primary-hover px-3 py-1.5 rounded hover:bg-primary/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" onClick={() => U(q)} disabled={q.saved}>{q.saved ? "Saved" : "Save"}</button></div></div>)}{j.length === 0 && N.length === 0 && <div className="border-2 border-dashed border-neutral-border-light dark:border-neutral-border-dark rounded-xl p-5 flex flex-col items-center justify-center text-center min-h-[220px]"><div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3"><span className="material-symbols-outlined text-slate-400">add</span></div><h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">Add your first level</h3><p className="text-xs text-slate-500 dark:text-slate-500 mt-1 max-w-[150px]">Create the next class in sequence</p></div>}</div><div className="fixed bottom-6 right-6 md:right-10 z-20"><button className={`bg-primary hover:bg-primary-hover text-white shadow-xl shadow-primary/30 rounded-full px-6 py-4 flex items-center gap-3 font-semibold transition-transform hover:-translate-y-1 ${j.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`} onClick={X} disabled={j.length === 0}><span className="material-symbols-outlined">save</span>Save All Changes</button></div></main>{_ && <div className="fixed inset-0 z-50 flex items-center justify-center p-4"><div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" /><div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all relative z-10 border border-slate-200 dark:border-slate-700"><div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800"><div><h3 className="text-lg font-semibold text-slate-900 dark:text-white">Edit Class Level</h3><p className="text-xs text-slate-500 mt-0.5">Update the prefix and the level number.</p></div><button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700" onClick={z} type="button"><span className="material-symbols-outlined text-xl">close</span></button></div><div className="p-6 space-y-5"><div className="space-y-1.5"><label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Class Prefix</label><VeComponent className="block w-full border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-primary focus:border-primary dark:bg-slate-700/50 dark:text-white sm:text-sm py-2.5" value={B} onChange={q => S(q.target.value)}>{ee.map(q => <option value={q.value} key={q.value}>{q.label}</option>)}</VeComponent></div><div className="space-y-1.5"><label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Level Number</label><input className="block w-full border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-primary focus:border-primary dark:bg-slate-700/50 dark:text-white sm:text-sm py-2.5 pl-2" type="number" value={M} onChange={q => V(q.target.value)} /></div></div><div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3 border-t border-slate-200 dark:border-slate-700"><button className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors border border-slate-300 dark:border-slate-600 shadow-sm" onClick={z} type="button">Cancel</button><button className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-dark rounded-lg shadow-md shadow-primary/20 transition-all" onClick={$} type="button">Save Changes</button></div></div></div>}<ToastContainer position="top-right" autoClose={4e3} hideProgressBar={true} newestOnTop={false} closeOnClick={false} rtl={false} pauseOnFocusLoss={true} draggable={true} pauseOnHover={true} theme="colored" /></>;
};
