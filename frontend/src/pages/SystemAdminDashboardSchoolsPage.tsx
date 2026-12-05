// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { VeComponent } from "./LandingPage";

export const A_ = [10, 25, 50, 100];

export function js(a, n = [], r = 10) {
  const [o, c] = React.useState(1);
  const [m, h] = React.useState(r);
  const x = Math.max(1, Math.ceil(a.length / m));
  const p = Math.min(o, x);
  React.useEffect(() => c(1), n);
  const g = React.useMemo(() => a.slice((p - 1) * m, p * m), [a, p, m]);
  return {
    page: p,
    setPage: c,
    pageSize: m,
    setPageSize: y => {
      h(y);
      return c(1);
    },
    slice: g,
    total: a.length
  };
}

export const O_ = (a, n) => {
  if (n <= 7) {
    return Array.from({
      length: n
    }, (m, h) => h + 1);
  }
  const r = [1];
  const o = Math.max(2, a - 1);
  const c = Math.min(n - 1, a + 1);
  if (o > 2) {
    r.push("gap");
  }
  for (let m = o; m <= c; m++) r.push(m);
  if (c < n - 1) {
    r.push("gap");
  }
  r.push(n);
  return r;
};

export const Rt = ({
  page,
  pageSize,
  total,
  onPage,
  onPageSize,
  noun = "results",
  sizes = A_
}) => {
  const x = Math.max(1, Math.ceil(total / pageSize));
  const p = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const g = Math.min(page * pageSize, total);
  const y = "min-w-8 h-8 px-2 inline-flex items-center justify-center rounded-lg text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
  return <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-500">{total === 0 ? `No ${noun}` : `Showing ${p}-${g} of ${total} ${noun}`}</p><div className="flex flex-wrap items-center gap-4">{onPageSize && total > sizes[0] && <label className="flex items-center gap-2 text-sm text-slate-500">Rows<select className="border border-slate-200 rounded-lg px-2 py-1 text-sm bg-white dark:bg-slate-800" value={pageSize} onChange={b => onPageSize(Number(b.target.value))}>{sizes.map(b => <option value={b} key={b}>{b}</option>)}</select></label>}{x > 1 && <nav className="flex items-center gap-1" aria-label="Pagination"><button type="button" className={`${y} text-slate-500 hover:bg-slate-100`} disabled={page === 1} onClick={() => onPage(1)} title="First page"><span className="material-symbols-outlined text-lg">first_page</span></button><button type="button" className={`${y} text-slate-500 hover:bg-slate-100`} disabled={page === 1} onClick={() => onPage(page - 1)} title="Previous"><span className="material-symbols-outlined text-lg">chevron_left</span></button>{O_(page, x).map((b, j) => b === "gap" ? <span className="px-1 text-slate-300" key={`g${j}`}>...</span> : <button type="button" onClick={() => onPage(b)} className={`${y} ${b === page ? "bg-primary text-white font-bold" : "text-slate-600 hover:bg-slate-100"}`} aria-current={b === page ? "page" : undefined} key={b}>{b}</button>)}<button type="button" className={`${y} text-slate-500 hover:bg-slate-100`} disabled={page === x} onClick={() => onPage(page + 1)} title="Next"><span className="material-symbols-outlined text-lg">chevron_right</span></button><button type="button" className={`${y} text-slate-500 hover:bg-slate-100`} disabled={page === x} onClick={() => onPage(x)} title="Last page"><span className="material-symbols-outlined text-lg">last_page</span></button></nav>}</div></div>;
};

export const Em = async a => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(a);
      return true;
    }
  } catch {}
  try {
    const n = document.createElement("textarea");
    n.value = a;
    n.setAttribute("readonly", "");
    n.style.position = "fixed";
    n.style.opacity = "0";
    document.body.appendChild(n);
    n.select();
    const r = document.execCommand("copy");
    document.body.removeChild(n);
    return r;
  } catch {
    return false;
  }
};

export const R_ = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const N0 = () => {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const n = new Uint32Array(10);
  crypto.getRandomValues(n);
  return Array.from(n, r => a[r % a.length]).join("");
};

export const co = (a = 0) => new Date(Date.now() + 3 * 36e5 + a * 864e5).toISOString().slice(0, 10);

export const NbComponent = ({
  open,
  prefill,
  onClose,
  onCreated
}) => {
  const [c, m] = React.useState({
    school_name: "",
    admin_name: "",
    admin_email: "",
    temp_password: "",
    status: "DEMO",
    demo_start: co(0),
    demo_end: co(14)
  });
  const [h, x] = React.useState(false);
  const [p, g] = React.useState("");
  const [y, b] = React.useState(null);
  const [j, C] = React.useState(false);
  const [N, w] = React.useState(true);
  if (React.useEffect(() => {
    if (open) {
      m({
        school_name: prefill?.school_name || "",
        admin_name: prefill?.admin_name || "",
        admin_email: prefill?.admin_email || "",
        temp_password: N0(),
        status: "DEMO",
        demo_start: co(0),
        demo_end: co(14)
      });
      g("");
      b(null);
      C(false);
    }
  }, [open, prefill]), !open) {
    return null;
  }
  const _ = S => M => m({
    ...c,
    [S]: M.target.value
  });
  const T = async S => {
    S.preventDefault();
    g("");
    x(true);
    try {
      const M = localStorage.getItem("token");
      const V = await axios.post(`${R_}/api/system-admin/platform/schools`, {
        ...c,
        demo_request_id: prefill?.demo_request_id
      }, {
        headers: {
          Authorization: M ? `Bearer ${M}` : ""
        }
      });
      b({
        school_name: c.school_name.trim(),
        email: c.admin_email.trim().toLowerCase(),
        password: c.temp_password,
        emailed: !!V.data.email_sent,
        range: c.status === "DEMO" ? `${c.demo_start} to ${c.demo_end}` : ""
      });
      onCreated?.();
    } catch (M) {
      g(M.response?.data?.message || "Could not create the school. Please try again.");
    } finally {
      x(false);
    }
  };
  const k = `${window.location.origin}/login`;
  const O = y ? `MYSCHOOL login for ${y.school_name}
${y.range ? `Demo period: ${y.range}
` : ""}Website: ${k}
Email: ${y.email}
Temporary password: ${y.password}
You will be asked to choose your own password the first time you sign in.` : "";
  const B = "mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true"><div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">{y ? <div><div className="flex items-center gap-3"><span className="material-symbols-outlined text-[36px] text-emerald-600">check_circle</span><div><h2 className="text-xl font-bold text-slate-900">School created</h2><p className={`text-sm ${y.emailed ? "text-emerald-700" : "text-amber-700"}`}>{y.emailed ? `The login details were emailed to ${y.email}.` : "The email could not be sent. Send these login details to the school yourself."}</p></div></div><pre className="mt-5 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">{O}</pre><p className="mt-2 text-xs text-slate-500">The password is shown only now. It is stored hashed and cannot be viewed again.</p><div className="mt-5 flex justify-end gap-3"><button onClick={async () => {
            C(await Em(O));
          }} className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><span className="material-symbols-outlined text-[18px]">{j ? "check" : "content_copy"}</span>{j ? "Copied" : "Copy login details"}</button><button onClick={onClose} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90">Done</button></div></div> : <form onSubmit={T} className="space-y-4"><div><h2 className="text-xl font-bold text-slate-900">Create school</h2><p className="text-sm text-slate-500">Only the name and the admin's login. The school fills in everything else after signing in.</p></div><div><label className="text-sm font-medium text-slate-700" htmlFor="cs-name">School name *</label><input id="cs-name" className={B} value={c.school_name} onChange={_("school_name")} maxLength={150} autoFocus={true} /></div><div className="grid gap-4 sm:grid-cols-2"><div><label className="text-sm font-medium text-slate-700" htmlFor="cs-admin">Admin name</label><input id="cs-admin" className={B} value={c.admin_name} onChange={_("admin_name")} maxLength={100} /></div><div><label className="text-sm font-medium text-slate-700" htmlFor="cs-email">Admin email *</label><input id="cs-email" type="email" className={B} value={c.admin_email} onChange={_("admin_email")} maxLength={160} /></div></div><div><label className="text-sm font-medium text-slate-700" htmlFor="cs-pass">Temporary password *</label><div className="mt-1.5 flex gap-2"><input id="cs-pass" type={N ? "text" : "password"} className={`${B} mt-0 font-mono`} value={c.temp_password} onChange={_("temp_password")} autoComplete="off" /><button type="button" onClick={() => w(!N)} aria-label={N ? "Hide" : "Show"} className="rounded-lg border border-slate-200 px-3 text-slate-500 hover:bg-slate-50"><span className="material-symbols-outlined text-[20px]">{N ? "visibility_off" : "visibility"}</span></button><button type="button" onClick={() => m({
              ...c,
              temp_password: N0()
            })} className="whitespace-nowrap rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">Generate</button></div><p className="mt-1.5 text-xs text-slate-500">At least 8 characters. The admin must replace it at first sign-in.</p></div><div><label className="text-sm font-medium text-slate-700" htmlFor="cs-status">School status</label><VeComponent id="cs-status" className={B} value={c.status} onChange={S => m({
            ...c,
            status: S.target.value
          })}><option value="DEMO">Demo (trial)</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></VeComponent></div>{c.status === "DEMO" && <div className="grid gap-4 sm:grid-cols-2"><div><label className="text-sm font-medium text-slate-700" htmlFor="cs-from">Demo starts</label><input id="cs-from" type="date" className={B} value={c.demo_start} onChange={_("demo_start")} /></div><div><label className="text-sm font-medium text-slate-700" htmlFor="cs-to">Demo ends (last day) *</label><input id="cs-to" type="date" className={B} value={c.demo_end} min={c.demo_start} onChange={_("demo_end")} /></div><p className="sm:col-span-2 -mt-2 text-xs text-slate-500">After the last day the school cannot sign in until you extend the date or make it Active. The admin is emailed the login and this period.</p></div>}{p && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{p}</div>}<div className="flex justify-end gap-3 pt-2"><button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" disabled={h} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60">{h ? "Creating…" : "Create school"}</button></div></form>}</div></div>;
};

export const w0 = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const SystemAdminDashboardSchoolsPage = () => {
  const a = useNavigate();
  const [n, r] = React.useState({
    schools: 0,
    active: 0,
    inactive: 0,
    demo: 0
  });
  const [o, c] = React.useState([]);
  const [m, h] = React.useState("");
  const [value, p] = React.useState("");
  const [g, y] = React.useState("");
  const [b, j] = React.useState("");
  const [C, onPage] = React.useState(1);
  const [pageSize, _] = React.useState(10);
  const [open, k] = React.useState(false);
  const [O, B] = React.useState(0);
  React.useEffect(() => {
    (async () => {
      try {
        const z = localStorage.getItem("token");
        const [R, $] = await Promise.all([axios.get(`${w0}/api/school/count/status`, {
          headers: {
            Authorization: z ? `Bearer ${z}` : ""
          }
        }), axios.get(`${w0}/api/school`, {
          headers: {
            Authorization: z ? `Bearer ${z}` : ""
          }
        })]);
        const q = R.data;
        r({
          schools: q.active + q.inactive + (q.demo || 0),
          active: q.active,
          inactive: q.inactive,
          demo: q.demo || 0
        });
        c($?.data?.schools || []);
      } catch (z) {
        console.log(z.response);
      }
    })();
  }, [O]);
  const S = React.useMemo(() => {
    const A = z => {
      if (Array.isArray(z)) {
        return z;
      }
      if (typeof z == "string") {
        try {
          const R = JSON.parse(z);
          return Array.isArray(R) ? R : [];
        } catch {
          return [];
        }
      }
      return [];
    };
    return o.map(z => {
      const R = A(z.school_levels ?? z.levels);
      const q = [z.region, z.district].filter(Boolean).join(", ");
      return {
        ...z,
        levels: R,
        location: q
      };
    });
  }, [o]);
  const M = React.useMemo(() => {
    const A = S.map(z => z.region).filter(Boolean);
    return Array.from(new Set(A));
  }, [S]);
  const V = React.useMemo(() => {
    const A = S.filter(z => !value || z.region === value).map(z => z.district).filter(Boolean);
    return Array.from(new Set(A));
  }, [S, value]);
  const ee = React.useMemo(() => {
    const A = S.flatMap(z => z.levels || []);
    return Array.from(new Set(A));
  }, [S]);
  const le = React.useMemo(() => {
    const A = m.trim().toLowerCase();
    return S.filter(z => {
      const R = A ? [z.school_name, z.name, z.reg_number, z.location, z.id].filter(Boolean).join(" ").toLowerCase().includes(A) : true;
      const $ = value ? z.region === value : true;
      const q = g ? z.district === g : true;
      const Q = b ? (z.levels || []).includes(b) : true;
      return R && $ && q && Q;
    });
  }, [S, m, value, g, b]);
  React.useEffect(() => {
    onPage(1);
  }, [m, value, g, b]);
  const U = React.useMemo(() => {
    const A = (C - 1) * pageSize;
    return le.slice(A, A + pageSize);
  }, [le, C, pageSize]);
  const X = () => {
    h("");
    p("");
    y("");
    j("");
  };
  const P = A => {
    a(`/system-admin-dashboard/modules/${A}`);
  };
  return <><main className="flex-1 px-6 lg:px-20 py-8 mx-auto w-full"><div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"><div><h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">School Management Directory</h1><p className="text-slate-500 dark:text-slate-400 mt-1">Centralized registry of all educational institutions across the network.</p></div><button type="button" onClick={() => k(true)} className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg font-semibold transition-all shadow-md shadow-primary/20"><span className="material-symbols-outlined text-xl">add</span><span>Create School</span></button></div><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"><div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4"><div className="size-12 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center text-primary"><span className="material-symbols-outlined text-2xl">school</span></div><div><p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">Total Schools</p><p className="text-2xl font-bold">{n.schools}</p></div></div><div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4"><div className="size-12 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center text-blue-600"><span className="material-symbols-outlined text-2xl">science</span></div><div><p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">Demo</p><p className="text-2xl font-bold">{n.demo}</p></div></div><div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4"><div className="size-12 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center text-green-600"><span className="material-symbols-outlined text-2xl">check_circle</span></div><div><p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">Active</p><p className="text-2xl font-bold">{n.active}</p></div></div><div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4"><div className="size-12 bg-amber-50 dark:bg-amber-900/20 rounded-lg flex items-center justify-center text-amber-600"><span className="material-symbols-outlined text-2xl">block</span></div><div><p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">Inactive</p><p className="text-2xl font-bold">{n.inactive}</p></div></div></div><div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 mb-6 flex flex-col gap-4"><div className="relative w-full"><span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">search</span><input className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-slate-100 placeholder:text-slate-500" placeholder="Search schools by name, EMIS ID, or registration number..." type="text" value={m} onChange={A => h(A.target.value)} /></div><div className="flex flex-wrap gap-3"><div className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium"><span className="material-symbols-outlined text-lg">location_on</span><VeComponent className="bg-transparent outline-none text-sm" value={value} onChange={A => {
              p(A.target.value);
              y("");
            }}><option value="">All Regions</option>{M.map(A => <option value={A} key={A}>{A}</option>)}</VeComponent><VeComponent className="bg-transparent outline-none text-sm" value={g} onChange={A => y(A.target.value)} disabled={!value}><option value="">All Districts</option>{V.map(A => <option value={A} key={A}>{A}</option>)}</VeComponent></div><div className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium"><span className="material-symbols-outlined text-lg">layers</span><VeComponent className="bg-transparent outline-none text-sm" value={b} onChange={A => j(A.target.value)}><option value="">All Levels</option>{ee.map(A => <option value={A} key={A}>{A}</option>)}</VeComponent></div><button className="ml-auto text-primary text-sm font-semibold hover:underline flex items-center gap-1" onClick={X} type="button"><span className="material-symbols-outlined text-lg">filter_list_off</span>Reset Filters</button></div></div><div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm"><div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead><tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800"><th className="px-6 py-4 text-xs font-bold uppercase">School Name</th><th className="px-6 py-4 text-xs font-bold uppercase">Location</th><th className="px-6 py-4 text-xs font-bold uppercase">Reg. Number</th><th className="px-6 py-4 text-xs font-bold uppercase">Levels</th><th className="px-6 py-4 text-xs font-bold uppercase">Status</th><th className="px-6 py-4 text-xs font-bold uppercase text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{U.length > 0 ? U.map(A => <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/30" key={A.id}><td className="px-6 py-4"><div className="flex items-center gap-3"><div className="size-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary font-bold">{A.school_name?.slice(0, 2).toUpperCase()}</div><div><p className="font-semibold">{A.school_name || A.name}</p><p className="text-xs text-slate-500">{"ID: "}{A.id.slice(0, 8).toUpperCase()}</p></div></div></td><td className="px-6 py-4 text-sm">{A.location || "-"}</td><td className="px-6 py-4 text-sm font-mono">{A.reg_number || "-"}</td><td className="px-6 py-4"><div className="flex flex-wrap gap-1">{(A.levels || []).map(z => <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-bold uppercase" key={z}>{z}</span>)}</div></td><td className="px-6 py-4"><span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${A.status === "ACTIVE" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : A.status === "DEMO" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"}`}><span className={`size-1.5 rounded-full ${A.status === "ACTIVE" ? "bg-green-500" : A.status === "DEMO" ? "bg-blue-500" : "bg-amber-500"}`} />{A.status === "ACTIVE" ? "Active" : A.status === "DEMO" ? "Demo" : "Inactive"}</span></td><td className="px-6 py-4 text-right"><button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400" onClick={() => P(A.id)}><span className="material-symbols-outlined">visibility</span></button></td></tr>) : <tr><td colSpan={6} className="text-center py-10 text-slate-400">No schools found</td></tr>}</tbody></table></div><Rt page={Math.min(C, Math.max(1, Math.ceil(le.length / pageSize)))} pageSize={pageSize} total={le.length} onPage={onPage} onPageSize={A => {
          _(A);
          onPage(1);
        }} noun="schools" /></div></main><NbComponent open={open} onClose={() => k(false)} onCreated={() => B(A => A + 1)} /></>;
};
