// @ts-nocheck
import { useParams } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ToastContainer } from "react-toastify";
import { qb } from "./ConfigurationIndexPage";
import { VeComponent } from "./LandingPage";

export const br = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const ik = {
  registration: {
    icon: "person_add",
    description: "Admissions, enrollments, and student records.",
    tone: "blue"
  },
  results: {
    icon: "menu_book",
    description: "Grades, reports, and exam tracking.",
    tone: "indigo"
  },
  finance: {
    icon: "payments",
    description: "Invoices, receipts, and payment tracking.",
    tone: "emerald"
  },
  events: {
    icon: "event",
    description: "Calendars, activities, and school events.",
    tone: "orange"
  },
  assignment: {
    icon: "assignment",
    description: "Homework, submissions, and deadlines.",
    tone: "amber"
  },
  chat: {
    icon: "chat",
    description: "Messaging and announcements for parents.",
    tone: "purple"
  }
};

export const K0 = {
  blue: {
    bg: "bg-blue-100 dark:bg-blue-900/40",
    text: "text-blue-600"
  },
  indigo: {
    bg: "bg-indigo-100 dark:bg-indigo-900/40",
    text: "text-indigo-600"
  },
  emerald: {
    bg: "bg-emerald-100 dark:bg-emerald-900/40",
    text: "text-emerald-600"
  },
  orange: {
    bg: "bg-orange-100 dark:bg-orange-900/40",
    text: "text-orange-600"
  },
  amber: {
    bg: "bg-amber-100 dark:bg-amber-900/40",
    text: "text-amber-600"
  },
  purple: {
    bg: "bg-purple-100 dark:bg-purple-900/40",
    text: "text-purple-600"
  },
  teal: {
    bg: "bg-teal-100 dark:bg-teal-900/40",
    text: "text-teal-600"
  }
};

export const SystemAdminDashboardModulesByDataPage = () => {
  const {
    data: a
  } = useParams();
  const n = qb;
  const [r, o] = React.useState({
    school_name: "",
    district: "",
    region: "",
    country: "",
    reg_number: "",
    school_levels: []
  });
  const [c, m] = React.useState([]);
  const [, h] = React.useState(true);
  const [x, p] = React.useState(false);
  const [value, y] = React.useState("ACTIVE");
  const [b, j] = React.useState(false);
  const [C, N] = React.useState("");
  React.useEffect(() => {
    (async () => {
      if (!a) {
        h(false);
        return;
      }
      try {
        const X = localStorage.getItem("token");
        const [P, A] = await Promise.all([axios.get(`${br}/api/school/${a}`, {
          headers: {
            Authorization: X ? `Bearer ${X}` : ""
          }
        }), axios.get(`${br}/api/modules/${a}`, {
          headers: {
            Authorization: X ? `Bearer ${X}` : ""
          }
        })]);
        const z = P?.data?.school;
        const R = z?.school_levels ?? z?.levels;
        const $ = Array.isArray(R) ? R : typeof R == "string" ? (() => {
          try {
            const q = JSON.parse(R);
            return Array.isArray(q) ? q : [];
          } catch {
            return [];
          }
        })() : [];
        o({
          school_name: z?.school_name || "",
          district: z?.district || "",
          region: z?.region || "",
          country: z?.country || "",
          reg_number: z?.reg_number || "",
          school_levels: $
        });
        if (["DEMO", "ACTIVE", "INACTIVE"].includes(z?.status)) {
          y(z.status);
        }
        N(z?.demo_end ? String(z.demo_end).slice(0, 10) : "");
        m(A?.data?.modules || []);
      } catch (X) {
        toast.error(X?.response?.data?.message || "Failed to load school data");
      } finally {
        h(false);
      }
    })();
  }, [a]);
  const w = r.country === "Tanzania";
  const _ = React.useMemo(() => n.map(U => U.name), [n]);
  const T = React.useMemo(() => n.find(U => U.name === r.region) || null, [r.region, n]);
  const k = React.useMemo(() => T?.districts.map(U => U.name) || [], [T]);
  const O = c.filter(U => U.is_enabled).length;
  const B = U => {
    o(X => {
      const P = X.school_levels.includes(U);
      return {
        ...X,
        school_levels: P ? X.school_levels.filter(A => A !== U) : [...X.school_levels, U]
      };
    });
  };
  const S = U => {
    o(X => ({
      ...X,
      country: U,
      region: U === "Tanzania" ? X.region : "",
      district: U === "Tanzania" ? X.district : ""
    }));
  };
  const M = U => {
    o(X => ({
      ...X,
      region: U,
      district: ""
    }));
  };
  const V = async U => {
    if (!a || U === value) {
      return;
    }
    const X = value;
    y(U);
    j(true);
    try {
      const P = localStorage.getItem("token");
      await axios.patch(`${br}/api/system-admin/platform/schools/${a}/status`, {
        status: U
      }, {
        headers: {
          Authorization: P ? `Bearer ${P}` : ""
        }
      });
      toast.success(`School is now ${U === "DEMO" ? "a demo" : U.toLowerCase()}`);
    } catch (P) {
      y(X);
      toast.error(P?.response?.data?.message || "Failed to change the status");
    } finally {
      j(false);
    }
  };
  const ee = async () => {
    if (!(!a || !C)) {
      j(true);
      try {
        const U = localStorage.getItem("token");
        await axios.patch(`${br}/api/system-admin/platform/schools/${a}/status`, {
          status: "DEMO",
          demo_end: C
        }, {
          headers: {
            Authorization: U ? `Bearer ${U}` : ""
          }
        });
        toast.success(`Demo now ends on ${C}`);
      } catch (U) {
        toast.error(U?.response?.data?.message || "Failed to change the demo end date");
      } finally {
        j(false);
      }
    }
  };
  const le = async U => {
    if (!a) {
      return;
    }
    const X = c;
    const P = c.map(A => A.key === U ? {
      ...A,
      is_enabled: !A.is_enabled
    } : A);
    m(P);
    try {
      p(true);
      const A = localStorage.getItem("token");
      const z = await axios.patch(`${br}/api/modules/${a}`, {
        modules: P.map(R => ({
          key: R.key,
          is_enabled: R.is_enabled
        }))
      }, {
        headers: {
          Authorization: A ? `Bearer ${A}` : ""
        }
      });
      m(z?.data?.modules || P);
    } catch (A) {
      m(X);
      toast.error(A?.response?.data?.message || "Failed to update modules");
    } finally {
      p(false);
    }
  };
  return <><main className="flex-1 mx-auto w-full px-4 lg:px-10 py-8 overflow-y-auto"><div className="mb-8 @container"><div className="flex flex-col md:flex-row items-stretch overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"><div className="w-full md:w-1/3 min-h-[160px] relative"><div className="absolute inset-0 bg-gradient-to-r from-primary/40 to-transparent" /></div><div className="flex-1 flex flex-col md:flex-row justify-between items-center p-6 gap-6"><div className="w-full md:w-auto"><p className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Currently Managing</p><h1 className="text-slate-900 dark:text-white text-2xl font-bold flex items-center gap-2">{r.school_name || "School Profile"}<span className="material-symbols-outlined text-green-500 text-xl">verified</span></h1><div className="flex items-center gap-4 mt-2"><div className="flex items-center gap-1 text-slate-600 dark:text-slate-400 text-sm"><span className="material-symbols-outlined text-sm">location_on</span>{[r.region, r.country].filter(Boolean).join(", ") || "Location pending"}</div><div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700" /><div className="flex items-center gap-1 text-slate-600 dark:text-slate-400 text-sm"><span className="material-symbols-outlined text-sm">id_card</span>{"REG: "}{r.reg_number || "--"}</div></div></div><div className="w-full md:w-auto flex flex-col items-center md:items-end gap-3"><div className="flex items-center gap-3 bg-primary/5 dark:bg-primary/10 px-4 py-3 rounded-lg border border-primary/20"><div className="text-center"><p className="text-primary text-2xl font-bold leading-none">{O}/{c.length || 0}</p><p className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase mt-1">Modules Active</p></div><div className="h-8 w-[1px] bg-primary/20" /><div className="text-primary flex items-center"><span className="material-symbols-outlined text-3xl">token</span></div></div><div className="w-full md:w-auto"><label htmlFor="school-status" className="block text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase mb-1">School status</label><VeComponent id="school-status" value={value} disabled={b} onChange={U => V(U.target.value)} className={`w-full md:w-48 rounded-lg h-10 px-3 text-sm font-bold border focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60 ${value === "ACTIVE" ? "bg-green-50 text-green-700 border-green-200" : value === "DEMO" ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}><option value="DEMO">Demo</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></VeComponent>{value === "DEMO" && <div className="mt-2 flex items-center gap-2"><input type="date" value={C} onChange={U => N(U.target.value)} aria-label="Last day of the demo" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm" /><button type="button" onClick={ee} disabled={b || !C} className="h-9 rounded-lg bg-primary px-3 text-xs font-semibold text-white disabled:opacity-60">Set end</button></div>}{value === "INACTIVE" && <p className="mt-1 max-w-48 text-[11px] text-amber-700">Users of this school cannot sign in.</p>}</div></div></div></div></div><div className="grid grid-cols-1 lg:grid-cols-12 gap-8"><div className="lg:col-span-5 space-y-6"><section className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"><div className="flex items-center gap-2 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4"><span className="material-symbols-outlined text-primary">info</span><h3 className="text-slate-900 dark:text-white text-lg font-bold">School Information</h3></div><p className="mb-5 flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-300"><span className="material-symbols-outlined text-[16px] mt-0.5">lock</span>View only. The school's own administrator manages these details. You control which modules the school can use.</p><form className="space-y-4" onSubmit={U => U.preventDefault()}><fieldset disabled={true} className="space-y-4 min-w-0 border-0 p-0 m-0"><div><label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-1.5">School Name</label><input className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" type="text" value={r.school_name} onChange={U => o(X => ({
                    ...X,
                    school_name: U.target.value
                  }))} /></div><div><label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-1.5">Registration Number</label><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-lg">tag</span><input className="focus:ring-primary focus:border-primary block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" type="text" value={r.reg_number} onChange={U => o(X => ({
                      ...X,
                      reg_number: U.target.value
                    }))} /></div></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-1.5">Country</label><VeComponent className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" value={r.country} onChange={U => S(U.target.value)}><option value="">Select Country</option><option>Tanzania</option><option>Kenya</option><option>Uganda</option><option>Rwanda</option></VeComponent></div><div><label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-1.5">Region</label>{w ? <><input className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" placeholder="Search region" list="tanzania-regions" value={r.region} onChange={U => M(U.target.value)} type="text" /><datalist id="tanzania-regions">{_.map(U => <option value={U} key={U} />)}</datalist></> : <input className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" placeholder="Region" value={r.region} onChange={U => o(X => ({
                      ...X,
                      region: U.target.value
                    }))} type="text" />}</div></div><div><label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-1.5">District</label>{w ? <VeComponent className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" value={r.district} onChange={U => o(X => ({
                    ...X,
                    district: U.target.value
                  }))}><option value="">Select District</option>{k.map(U => <option value={U} key={U}>{U}</option>)}</VeComponent> : <input className="focus:ring-primary focus:border-primary block w-full pl-4 sm:text-sm border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-lg py-2.5" placeholder="District" type="text" value={r.district} onChange={U => o(X => ({
                    ...X,
                    district: U.target.value
                  }))} />}</div><div><label className="block text-slate-700 dark:text-slate-300 text-sm font-semibold mb-2">School Levels Offered</label><div className="flex flex-wrap gap-2">{[{
                      label: "Primary",
                      value: "PRIMARY"
                    }, {
                      label: "O-Level",
                      value: "O-Level"
                    }, {
                      label: "A-Level",
                      value: "A-Level"
                    }].map(U => {
                      const X = r.school_levels.includes(U.value);
                      return <button className={X ? "flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary text-white text-xs font-bold transition-all" : "flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 text-xs font-bold hover:border-primary hover:text-primary transition-all"} type="button" onClick={() => B(U.value)} key={U.value}>{U.label}{X ? <span className="material-symbols-outlined text-xs">close</span> : <span className="material-symbols-outlined text-xs">add</span>}</button>;
                    })}</div></div></fieldset></form></section></div><div className="lg:col-span-7 space-y-6"><section className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"><div className="flex items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800 pb-4"><div className="flex items-center gap-2"><span className="material-symbols-outlined text-primary">extension</span><h3 className="text-slate-900 dark:text-white text-lg font-bold">Module Access Permissions</h3></div><span className="text-slate-500 text-xs font-medium">{x ? "Saving changes..." : "Auto-saves on change"}</span></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{c.map(U => {
                const X = ik[U.key] || {
                  icon: "extension",
                  description: "Module configuration.",
                  tone: "teal"
                };
                const P = K0[X.tone] || K0.teal;
                return <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50" key={U.key}><div className={`size-10 rounded-lg ${P.bg} ${P.text} flex items-center justify-center shrink-0`}><span className="material-symbols-outlined">{X.icon}</span></div><div className="flex-1"><div className="flex items-center justify-between mb-1"><h4 className="font-bold text-sm text-slate-900 dark:text-white">{U.label}</h4><div className="relative inline-block w-10 h-5 align-middle select-none transition duration-200 ease-in"><input checked={U.is_enabled} className={U.is_enabled ? "toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 border-primary appearance-none cursor-pointer right-0" : "toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 border-slate-300 appearance-none cursor-pointer left-0"} name={`toggle-${U.key}`} type="checkbox" onChange={() => le(U.key)} /><label className={U.is_enabled ? "toggle-label block overflow-hidden h-5 rounded-full bg-primary cursor-pointer" : "toggle-label block overflow-hidden h-5 rounded-full bg-slate-200 cursor-pointer"} /></div></div><p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">{X.description}</p></div></div>;
              })}</div></section></div></div></main><ToastContainer position="top-right" autoClose={4e3} hideProgressBar={true} newestOnTop={false} closeOnClick={false} rtl={false} pauseOnFocusLoss={true} draggable={true} pauseOnHover={true} theme="colored" /></>;
};
