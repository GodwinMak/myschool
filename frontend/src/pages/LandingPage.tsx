// @ts-nocheck
import * as React from "react";
import ReactDOM from "react-dom";
import { useLocation } from "react-router-dom";
import { Link } from "react-router-dom";
import { P_Component } from "./PrivacyPage";

export const sb = a => React.Children.toArray(a).map(n => typeof n == "string" || typeof n == "number" ? String(n) : React.isValidElement(n) ? sb(n.props.children) : "").join("");

export const ab = (a, n = []) => {
  React.Children.forEach(a, r => {
    if (!React.isValidElement(r)) {
      return;
    }
    const o = r;
    if (o.type === "option") {
      const c = sb(o.props.children);
      n.push({
        value: o.props.value !== undefined ? String(o.props.value) : c,
        label: c,
        disabled: !!o.props.disabled
      });
    } else {
      if (o.props?.children) {
        ab(o.props.children, n);
      }
    }
  });
  return n;
};

export const b0 = /(^|\s)((sm:|md:|lg:)?(w-|min-w-|max-w-|flex-|basis-)\S*|shrink-0|grow|col-span-\S+)/g;

export function VeComponent({
  value,
  defaultValue,
  onChange,
  className = "",
  disabled,
  required,
  id: h,
  name,
  title,
  children,
  placeholder
}) {
  const b = React.useMemo(() => ab(children), [children]);
  const [j, C] = React.useState(String(defaultValue ?? ""));
  const N = value !== undefined ? String(value) : j;
  const w = b.find(Q => Q.value === N);
  const [_, T] = React.useState(false);
  const [k, O] = React.useState("");
  const [B, S] = React.useState(0);
  const [M, V] = React.useState({
    left: 0,
    top: 0,
    width: 0,
    up: false
  });
  const ee = React.useRef(null);
  const le = React.useRef(null);
  const U = React.useRef(null);
  const X = React.useMemo(() => {
    const Q = k.trim().toLowerCase();
    return Q ? b.filter(he => he.label.toLowerCase().includes(Q)) : b;
  }, [b, k]);
  const P = () => {
    const Q = ee.current?.getBoundingClientRect();
    if (!Q) {
      return;
    }
    const he = window.innerHeight - Q.bottom;
    const ge = he < 260 && Q.top > he;
    V({
      left: Q.left,
      top: ge ? Q.top : Q.bottom,
      width: Q.width,
      up: ge
    });
  };
  React.useEffect(() => {
    if (!_) {
      return;
    }
    P();
    O("");
    S(Math.max(0, b.findIndex(ge => ge.value === N)));
    setTimeout(() => U.current?.focus(), 0);
    const Q = ge => {
      if (!le.current?.contains(ge.target) && !ee.current?.contains(ge.target)) {
        T(false);
      }
    };
    const he = ge => {
      if (!le.current?.contains(ge.target)) {
        T(false);
      }
    };
    document.addEventListener("mousedown", Q);
    window.addEventListener("scroll", he, true);
    window.addEventListener("resize", P);
    return () => {
      document.removeEventListener("mousedown", Q);
      window.removeEventListener("scroll", he, true);
      window.removeEventListener("resize", P);
    };
  }, [_]);
  React.useEffect(() => {
    le.current?.querySelector(`[data-i="${B}"]`)?.scrollIntoView({
      block: "nearest"
    });
  }, [B, _]);
  const A = Q => {
    if (Q.disabled) {
      return;
    }
    if (value === undefined) {
      C(Q.value);
    }
    const he = {
      value: Q.value,
      name: name ?? "",
      id: h ?? ""
    };
    onChange?.({
      target: he,
      currentTarget: he
    });
    T(false);
    ee.current?.focus();
  };
  const z = Q => {
    if (Q.key === "ArrowDown") {
      Q.preventDefault();
      S(he => Math.min(X.length - 1, he + 1));
    } else {
      if (Q.key === "ArrowUp") {
        Q.preventDefault();
        S(he => Math.max(0, he - 1));
      } else {
        if (Q.key === "Enter") {
          Q.preventDefault();
          if (X[B]) {
            A(X[B]);
          }
        } else {
          if (Q.key === "Escape") {
            Q.preventDefault();
            T(false);
            ee.current?.focus();
          } else {
            if (Q.key === "Tab") {
              T(false);
            }
          }
        }
      }
    }
  };
  const R = (className.match(b0) || []).join(" ");
  const $ = className.replace(b0, " ");
  const q = !w || w.value === "";
  return <div className={`relative ${R.includes("w-") ? "" : "w-full"} ${R}`}><button ref={ee} type="button" id={h} title={title} disabled={disabled} aria-haspopup="listbox" aria-expanded={_} onClick={() => !disabled && T(Q => !Q)} onKeyDown={Q => {
      if (!_ && (Q.key === "ArrowDown" || Q.key === "ArrowUp")) {
        Q.preventDefault();
        T(true);
      }
    }} className={`${$} w-full flex items-center justify-between gap-2 text-left ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}><span className={`truncate ${q ? "text-slate-400" : ""}`}>{w ? w.label || placeholder || "Select…" : placeholder || "Select…"}</span><span className="material-symbols-outlined text-base text-slate-400 shrink-0">expand_more</span></button>{required && <input tabIndex={-1} aria-hidden={true} required={true} value={N} onChange={() => {}} className="absolute inset-x-0 bottom-0 h-px w-full opacity-0 pointer-events-none" />}{_ && ReactDOM.createPortal(<div ref={le} onKeyDown={z} style={{
      position: "fixed",
      left: M.left,
      width: Math.max(M.width, 180),
      zIndex: 1e4,
      ...(M.up ? {
        bottom: window.innerHeight - M.top + 4
      } : {
        top: M.top + 4
      })
    }} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl text-sm text-slate-900 dark:text-slate-100"><div className="p-2 border-b border-slate-100 dark:border-slate-800"><input ref={U} value={k} onChange={Q => {
          O(Q.target.value);
          S(0);
        }} placeholder="Search…" autoComplete="off" className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-transparent px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary/30" /></div><ul role="listbox" className="max-h-60 overflow-y-auto py-1">{X.length === 0 && <li className="px-3 py-2 text-slate-400">No match</li>}{X.map((Q, he) => <li data-i={he} role="option" aria-selected={Q.value === N} onMouseEnter={() => S(he)} onClick={() => A(Q)} className={`px-3 py-1.5 cursor-pointer flex items-center justify-between gap-2 ${he === B ? "bg-slate-100 dark:bg-slate-800" : ""} ${Q.disabled ? "opacity-40 cursor-not-allowed" : ""} ${Q.value === N ? "font-semibold text-primary" : ""}`} key={Q.value + he}><span className="truncate">{Q.label || "—"}</span>{Q.value === N && <span className="material-symbols-outlined text-base">check</span>}</li>)}</ul></div>, document.body)}</div>;
}

export const c_ = {
  up: "translate-y-8",
  left: "-translate-x-8",
  right: "translate-x-8",
  none: ""
};

export function Hs({
  children,
  className = "",
  delay = 0,
  from = "up",
  as: CComponent = "div"
}) {
  const m = React.useRef(null);
  const [h, x] = React.useState(false);
  React.useEffect(() => {
    const p = m.current;
    if (!p) {
      return;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver > "u") {
      x(true);
      return;
    }
    const y = new IntersectionObserver(b => {
      if (b.some(j => j.isIntersecting)) {
        x(true);
        y.disconnect();
      }
    }, {
      threshold: .12,
      rootMargin: "0px 0px -40px 0px"
    });
    y.observe(p);
    return () => y.disconnect();
  }, []);
  return <CComponent ref={m} style={{
    transitionDelay: h ? `${delay}ms` : "0ms"
  }} className={`transition-all duration-700 ease-out will-change-transform ${h ? "translate-x-0 translate-y-0 opacity-100" : `${c_[from]} opacity-0`} ${className}`}>{children}</CComponent>;
}

export const d_ = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const u_ = ["Arusha", "Dar es Salaam", "Dodoma", "Geita", "Iringa", "Kagera", "Katavi", "Kigoma", "Kilimanjaro", "Lindi", "Manyara", "Mara", "Mbeya", "Morogoro", "Mtwara", "Mwanza", "Njombe", "Pwani", "Rukwa", "Ruvuma", "Shinyanga", "Simiyu", "Singida", "Songwe", "Tabora", "Tanga", "Zanzibar"];

export const m_ = [{
  icon: "groups",
  title: "Students, parents and teachers",
  text: "One record for every learner, linked to their parent and class. Add people one by one and see who is who at a glance."
}, {
  icon: "payments",
  title: "School fees under control",
  text: "Set fees per class, record each payment, and see every student's balance. No more notebooks and lost receipts."
}, {
  icon: "grading",
  title: "NECTA or your own grading",
  text: "Start from NECTA-style grade scales for primary, O-Level and A-Level, or define the scale your school uses."
}, {
  icon: "account_tree",
  title: "Classes and subjects",
  text: "Organise classes and streams, then allocate subjects to the right teachers."
}, {
  icon: "event",
  title: "Calendar and events",
  text: "Put exams, meetings and holidays in one shared calendar so nobody misses a date."
}, {
  icon: "admin_panel_settings",
  title: "Your data stays yours",
  text: "Every school is kept separate. Staff only see their own school, and you decide who can do what."
}];

export const h_ = [{
  n: "1",
  title: "Book a demo",
  text: "Tell us about your school. We call you and show the system working with realistic data."
}, {
  n: "2",
  title: "We set up your school",
  text: "Classes, fees, terms and grading are configured with you, so you start with a system that already fits."
}, {
  n: "3",
  title: "Your team signs in",
  text: "Admins, teachers and parents each get an account and see only what they need."
}];

export const x_ = [{
  q: "Who is MYSCHOOL for?",
  a: "Primary and secondary schools in Tanzania, public or private, that want to move their records, fees and results off paper and spreadsheets."
}, {
  q: "Does it support NECTA grading?",
  a: "Yes. You can start from NECTA-style grade scales for primary, O-Level and A-Level and adjust them, or build your own scale from scratch. We confirm the scales with you during setup."
}, {
  q: "Can parents see their child's information?",
  a: "Parents get their own sign-in. Which information they see is controlled by your school."
}, {
  q: "Is our school's data separate from other schools?",
  a: "Yes. Each school's data is isolated. Staff at one school cannot see another school's records."
}, {
  q: "How much does it cost?",
  a: "It depends on the size of your school. Book a demo and we will send a clear quote after the call."
}];

export const LandingPage = () => {
  const a = useLocation();
  const [n, r] = React.useState(false);
  React.useEffect(() => {
    document.title = "MYSCHOOL – School management for Tanzanian schools";
    const c = document.documentElement;
    const m = c.style.scrollBehavior;
    c.style.scrollBehavior = "smooth";
    return () => {
      c.style.scrollBehavior = m;
    };
  }, []);
  React.useEffect(() => {
    if (a.hash) {
      const c = document.getElementById(a.hash.slice(1));
      if (c) {
        setTimeout(() => c.scrollIntoView({
          behavior: "smooth"
        }), 50);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [a.hash]);
  const OComponent = ({
    href,
    children
  }) => <a href={href} onClick={() => r(false)} className="text-sm font-medium text-slate-600 transition hover:text-primary">{children}</a>;
  return <div className="font-display bg-white text-slate-800 antialiased"><header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5"><a href="#top" className="flex items-center gap-2.5"><img src="/favicon.svg" alt="" className="h-9 w-9 rounded-lg shadow-md shadow-primary/30" /><span className="text-lg font-bold tracking-tight text-slate-900">MYSCHOOL</span></a><nav className="hidden items-center gap-8 md:flex"><OComponent href="#features">Features</OComponent><OComponent href="#how">How it works</OComponent><OComponent href="#faq">FAQ</OComponent></nav><div className="hidden items-center gap-3 md:flex"><Link to="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Log in</Link><a href="#demo" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-primary/30 transition hover:bg-primary-700">Book a demo</a></div><button className="md:hidden" onClick={() => r(!n)} aria-label="Menu" aria-expanded={n}><span className="material-symbols-outlined text-[28px]">{n ? "close" : "menu"}</span></button></div>{n && <div className="flex flex-col gap-4 border-t border-slate-100 bg-white px-5 py-5 md:hidden"><OComponent href="#features">Features</OComponent><OComponent href="#how">How it works</OComponent><OComponent href="#faq">FAQ</OComponent><Link to="/login" className="text-sm font-semibold text-slate-700">Log in</Link><a href="#demo" onClick={() => r(false)} className="rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-white">Book a demo</a></div>}</header><section id="top" className="relative overflow-hidden"><div aria-hidden={true} className="absolute inset-0 -z-10" style={{
        background: "radial-gradient(70% 60% at 85% 0%, rgba(19,91,236,.10), transparent 70%), linear-gradient(#f8fafc, #fff)"
      }} /><div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-2"><Hs from="left"><span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary"><span className="material-symbols-outlined text-[16px]">flag</span>Made in Tanzania, for Tanzanian schools</span><h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">Run your whole school from one place.</h1><p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">Student records, school fees, results and communication, together in one simple system. Less paperwork for your staff, clear answers for parents.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><a href="#demo" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-700">Book a demo<span className="material-symbols-outlined text-[18px]">arrow_forward</span></a><Link to="/login" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"><span className="material-symbols-outlined text-[18px]">login</span>Log in to your school</Link></div><p className="mt-4 text-sm text-slate-500">Free demo. No commitment. We reply within one working day.</p></Hs><Hs from="right" delay={150} className="relative"><div aria-hidden={true} className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/15 to-transparent blur-2xl" /><div aria-hidden={true} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/10"><div className="mb-4 flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-300" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-300" /></div><div className="grid grid-cols-3 gap-3">{[{
                l: "Students",
                v: "842",
                i: "groups"
              }, {
                l: "Fees collected",
                v: "78%",
                i: "payments"
              }, {
                l: "Classes",
                v: "14",
                i: "account_tree"
              }].map(c => <div className="rounded-xl border border-slate-100 bg-slate-50 p-3" key={c.l}><span className="material-symbols-outlined text-[20px] text-primary">{c.i}</span><p className="mt-2 text-xl font-bold text-slate-900">{c.v}</p><p className="text-xs text-slate-500">{c.l}</p></div>)}</div><div className="mt-4 rounded-xl border border-slate-100 p-3"><p className="mb-3 text-xs font-semibold text-slate-500">Fee balance by class</p>{[["Form 1", 82], ["Form 2", 64], ["Form 3", 91], ["Form 4", 55]].map(([c, m]) => <div className="mb-2.5 flex items-center gap-3 last:mb-0" key={c}><span className="w-14 text-xs text-slate-600">{c}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-primary" style={{
                    width: `${m}%`
                  }} /></div><span className="w-9 text-right text-xs font-medium text-slate-600">{m}%</span></div>)}</div><p className="mt-3 text-center text-[11px] text-slate-400">Illustration with sample numbers</p></div></Hs></div></section><section id="features" className="scroll-mt-16 bg-slate-50 py-20"><div className="mx-auto max-w-6xl px-5"><Hs className="max-w-2xl"><h2 className="text-3xl font-bold tracking-tight text-slate-900">Everything the school office does every day</h2><p className="mt-3 text-slate-600">Built around how Tanzanian schools actually work: terms, classes, fees and NECTA-style results.</p></Hs><div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{m_.map((c, m) => <Hs delay={m % 3 * 100} className="rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-lg hover:shadow-slate-900/5" key={c.title}><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><span className="material-symbols-outlined">{c.icon}</span></span><h3 className="mt-4 text-lg font-semibold text-slate-900">{c.title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{c.text}</p></Hs>)}</div></div></section><section className="py-20"><div className="mx-auto max-w-6xl px-5"><Hs><h2 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900">A clear view for everyone at school</h2></Hs><div className="mt-10 grid gap-5 md:grid-cols-3">{[{
            icon: "admin_panel_settings",
            t: "School administrators",
            d: "Manage students, staff, classes and fees. Know where the school stands without chasing paper."
          }, {
            icon: "co_present",
            t: "Teachers",
            d: "See your classes and subjects, and spend less time on records and more time teaching."
          }, {
            icon: "family_restroom",
            t: "Parents",
            d: "Their own sign-in to follow their child's progress and school information."
          }].map((c, m) => <Hs delay={m * 120} className="rounded-2xl border border-slate-200 p-6" key={c.t}><span className="material-symbols-outlined text-[28px] text-primary">{c.icon}</span><h3 className="mt-3 text-lg font-semibold text-slate-900">{c.t}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{c.d}</p></Hs>)}</div></div></section><section id="how" className="scroll-mt-16 bg-[#0b1020] py-20 text-white"><div className="mx-auto max-w-6xl px-5"><Hs><h2 className="max-w-2xl text-3xl font-bold tracking-tight">From first call to first login</h2></Hs><div className="mt-12 grid gap-8 md:grid-cols-3">{h_.map((c, m) => <Hs delay={m * 150} key={c.n}><span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold">{c.n}</span><h3 className="mt-4 text-lg font-semibold">{c.title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-300">{c.text}</p></Hs>)}</div></div></section><section id="demo" className="scroll-mt-16 py-20"><div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-5"><Hs from="left" className="lg:col-span-2"><h2 className="text-3xl font-bold tracking-tight text-slate-900">Book a free demo</h2><p className="mt-3 text-slate-600">Fill in the form and we will call you to arrange a short walkthrough, in person or online.</p><ul className="mt-8 space-y-4 text-sm text-slate-700">{["A 30-minute walkthrough using your school's own situation", "Answers to your questions about fees, results and setup", "A clear quote, with no obligation"].map(c => <li className="flex gap-3" key={c}><span className="material-symbols-outlined text-[20px] text-emerald-600">check_circle</span>{c}</li>)}</ul></Hs><Hs from="right" delay={120} className="lg:col-span-3"><P_Component /></Hs></div></section><section id="faq" className="scroll-mt-16 bg-slate-50 py-20"><div className="mx-auto max-w-3xl px-5"><Hs><h2 className="text-3xl font-bold tracking-tight text-slate-900">Common questions</h2></Hs><Hs delay={100} className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">{x_.map(c => <details className="group p-5" key={c.q}><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">{c.q}<span className="material-symbols-outlined text-slate-400 transition group-open:rotate-180">expand_more</span></summary><p className="mt-3 text-sm leading-relaxed text-slate-600">{c.a}</p></details>)}</Hs></div></section><footer className="border-t border-slate-100 py-10"><div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-sm text-slate-500 sm:flex-row"><div className="flex items-center gap-2"><img src="/favicon.svg" alt="" className="h-6 w-6 rounded-md" /><span className="font-semibold text-slate-700">MYSCHOOL</span><span>{"© "}{new Date().getFullYear()}</span></div><div className="flex gap-6"><Link to="/login" className="hover:text-primary">Log in</Link><a href="#demo" className="hover:text-primary">Book a demo</a><Link to="/privacy" className="hover:text-primary">Privacy</Link></div></div></footer></div>;
};
