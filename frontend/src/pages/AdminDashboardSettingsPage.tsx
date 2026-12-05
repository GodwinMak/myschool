// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { API_BASE_URL, Te, apiMessage, authHeaders, xe, ye } from "./AdminDashboardLayout";
import { Rt, js } from "./SystemAdminDashboardSchoolsPage";
import { Bk, W0, Z0 } from "./AdminDashboardAcademicResultsPage";
import { VeComponent } from "./LandingPage";

export const Yk = ({
  opt
}) => {
  const [n, r] = React.useState(String(new Date().getFullYear()));
  const [value, c] = React.useState(opt.types[0]?.id || "");
  const [m, h] = React.useState("");
  const [x, p] = React.useState("");
  const [g, y] = React.useState("");
  const [b, j] = React.useState(null);
  const [C, N] = React.useState(false);
  const w = opt.classes.find(M => M.id === x);
  const _ = opt.terms.filter(M => String(M.year) === n);
  React.useEffect(() => {
    if (j(null), !x || !value || !n) {
      return;
    }
    let M = true;
    N(true);
    axios.get(`${API_BASE_URL}/api/exam/academic/results`, {
      headers: authHeaders(),
      params: {
        class_level_id: x,
        exam_type_id: value,
        exam_year: n,
        term_id: m || undefined,
        sub_class_level_id: g || undefined
      }
    }).then(V => M && j(V.data)).catch(V => M && toast.error(apiMessage(V, "Could not load results"))).finally(() => M && N(false));
    return () => {
      M = false;
    };
  }, [x, value, n, m, g]);
  const T = b?.students || [];
  const k = js(T, [x, value, n, m, g]);
  const O = b ? `${b.class.label}${b.sub_class ? " " + b.sub_class.name : ""} · ${b.exam_type.name} ${b.year}${b.term ? " · " + b.term.name : ""}` : "";
  const B = !!g;
  const S = ({
    list,
    offset = 0
  }) => <table className="w-full text-left text-sm"><thead><tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider"><th className="px-3 py-2 font-semibold">#</th><th className="px-3 py-2 font-semibold">Student</th>{!B && <th className="px-3 py-2 font-semibold">Sub-class</th>}{b.subjects.map(ee => <th className="px-3 py-2 font-semibold whitespace-nowrap" key={ee.id}>{ee.name}</th>)}<th className="px-3 py-2 font-semibold">Total</th><th className="px-3 py-2 font-semibold">Avg %</th><th className="px-3 py-2 font-semibold">Class pos.</th>{b.class && (list.some(ee => ee.rank_sub) || B) && <th className="px-3 py-2 font-semibold">Sub-class pos.</th>}</tr></thead><tbody className="divide-y divide-slate-100">{list.map((ee, le) => <tr key={ee.student_id}><td className="px-3 py-2 text-slate-400">{offset + le + 1}</td><td className="px-3 py-2 font-semibold text-slate-900 whitespace-nowrap">{ee.name}</td>{!B && <td className="px-3 py-2">{ee.sub_class || "-"}</td>}{b.subjects.map(U => <td className="px-3 py-2 whitespace-nowrap" key={U.id}>{ee.marks[U.id] ? `${ee.marks[U.id].marks}${ee.marks[U.id].grade ? ` (${ee.marks[U.id].grade})` : ""}` : "-"}</td>)}<td className="px-3 py-2">{ee.subjects ? ee.total : "-"}</td><td className="px-3 py-2 font-semibold">{ee.average ?? "-"}</td><td className="px-3 py-2 font-semibold">{W0(ee.rank_class, ee.class_size)}</td>{(list.some(U => U.rank_sub) || B) && <td className="px-3 py-2 font-semibold">{W0(ee.rank_sub, ee.sub_size)}</td>}</tr>)}</tbody></table>;
  return <div className="space-y-4"><div className="grid grid-cols-2 lg:grid-cols-5 gap-3 print:hidden"><div><label className={Te}>Year</label><input className={xe} type="number" value={n} onChange={M => {
          r(M.target.value);
          return h("");
        }} /></div><div><label className={Te}>Exam type</label><VeComponent className={xe} value={value} onChange={M => c(M.target.value)}>{opt.types.map(M => <option value={M.id} key={M.id}>{M.name}</option>)}</VeComponent></div><div><label className={Te}>Term</label><VeComponent className={xe} value={m} onChange={M => h(M.target.value)}><option value="">All terms</option>{_.map(M => <option value={M.id} key={M.id}>{M.name}</option>)}</VeComponent></div><div><label className={Te}>Class</label><VeComponent className={xe} value={x} onChange={M => {
          p(M.target.value);
          return y("");
        }}><option value="">Choose class</option>{opt.classes.map(M => <option value={M.id} key={M.id}>{M.label}</option>)}</VeComponent></div><div><label className={Te}>Show</label><VeComponent className={xe} disabled={!w || w.streams.length === 0} value={g} onChange={M => y(M.target.value)}><option value="">Whole class</option>{w?.streams.map(M => <option value={M.id} key={M.id}>{"Sub-class "}{M.name}</option>)}</VeComponent></div></div>{x ? C ? <p className="text-sm text-slate-500">Loading...</p> : b && b.exams_count === 0 ? <p className={`${ye} p-8 text-center text-sm text-slate-500`}>{"There are no exams of this type for this class in "}{n}.</p> : b ? <><div className={`${ye} overflow-x-auto print:hidden`}><S list={k.slice} offset={(k.page - 1) * k.pageSize} /></div><div className="print:hidden"><Rt page={k.page} pageSize={k.pageSize} total={k.total} onPage={k.setPage} onPageSize={k.setPageSize} noun="students" /></div><div className="print-area hidden print:block"><h2 className="text-xl font-bold mb-3">{O}</h2><S list={T} /></div></> : null : <p className={`${ye} p-8 text-center text-sm text-slate-500`}>Choose a class to see its results.</p>}</div>;
};

export const Fk = ({
  opt
}) => {
  const [n, r] = React.useState("");
  const [value, c] = React.useState("");
  const [m, h] = React.useState([]);
  const [x, p] = React.useState(null);
  const [g, y] = React.useState(String(new Date().getFullYear()));
  const [b, j] = React.useState(false);
  const C = opt.types.find(S => S.id === value)?.name || "";
  const N = async () => {
    if (x) {
      j(true);
      try {
        const {
          openReportPdf
        } = await import("../pdf/ReportCardPdf");
        await openReportPdf(x, _);
      } catch {
        toast.error("Could not build the PDF");
      } finally {
        j(false);
      }
    }
  };
  React.useEffect(() => {
    if (n.trim().length < 2) {
      return h([]);
    }
    const S = setTimeout(() => {
      axios.get(`${API_BASE_URL}/api/exam/academic/students`, {
        headers: authHeaders(),
        params: {
          search: n.trim()
        }
      }).then(M => h(M.data.students)).catch(() => h([]));
    }, 250);
    return () => clearTimeout(S);
  }, [n]);
  const w = async S => {
    try {
      p((await axios.get(`${API_BASE_URL}/api/exam/academic/student/${S}`, {
        headers: authHeaders()
      })).data);
      h([]);
    } catch (M) {
      toast.error(apiMessage(M, "Could not load the student"));
    }
  };
  const _ = (x?.reports || []).filter(S => S.exam_type === C && String(S.year) === g);
  const [T, k] = React.useState({});
  const O = S => `${S.exam_type_id}|${S.year}|${S.term_id || ""}`;
  const B = async (S, M) => {
    if (!x) {
      return;
    }
    const V = T[O(S)] || {};
    const ee = (M === "class_teacher_comment" ? V.ct : V.ht) ?? (S[M] || "");
    try {
      await axios.put(`${API_BASE_URL}/api/exam/academic/comment`, {
        student_id: x.student.id,
        exam_type_id: S.exam_type_id,
        exam_year: S.year,
        term_id: S.term_id || undefined,
        [M]: ee
      }, {
        headers: authHeaders()
      });
      p({
        ...x,
        reports: x.reports.map(le => le === S ? {
          ...le,
          [M]: ee.trim() || null
        } : le)
      });
      toast.success("Comment saved");
    } catch (le) {
      toast.error(apiMessage(le, "Could not save the comment"));
    }
  };
  return <div className="space-y-4"><div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:hidden"><div><label className={Te}>1. Year</label><input className={xe} type="number" value={g} onChange={S => y(S.target.value)} /></div><div><label className={Te}>2. Exam</label><VeComponent className={xe} value={value} onChange={S => c(S.target.value)}><option value="">Choose the exam</option>{opt.types.map(S => <option value={S.id} key={S.id}>{S.name}</option>)}</VeComponent></div><div className="sm:col-span-2 relative"><label className={Te}>3. Student</label><input className={xe} disabled={!value} placeholder={value ? "Type a name or admission number" : "Choose the exam first"} value={n} onChange={S => r(S.target.value)} />{m.length > 0 && <ul className={`${ye} absolute z-10 mt-1 w-full max-h-64 overflow-y-auto`}>{m.map(S => <li key={S.id}><button type="button" className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50" onClick={() => w(S.id)}><span className="font-semibold">{S.name}</span>{" "}<span className="text-slate-400">{S.admission_no}</span></button></li>)}</ul>}</div></div>{x ? _.length === 0 ? <p className={`${ye} p-8 text-center text-sm text-slate-500`}>{x.student.name}{" has no results for "}{C}{" "}{g}.</p> : <div className="space-y-8"><div className="flex justify-end"><button type="button" disabled={b} onClick={N} className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold inline-flex items-center gap-2 hover:bg-slate-50 disabled:opacity-60"><span className="material-symbols-outlined text-base">picture_as_pdf</span>{b ? "Preparing..." : "Print report card (PDF)"}</button></div>{_.map((S, M) => <article className={`${ye} overflow-hidden card-page`} key={M}><header className="p-6 md:p-8 border-b border-slate-200 bg-slate-50/60 flex flex-col md:flex-row justify-between gap-6"><div className="flex items-start gap-5"><div className="h-16 w-16 rounded-lg bg-primary text-white flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-3xl">school</span></div><div><h3 className="text-2xl font-bold text-slate-900">{x.school}</h3>{x.school_address && <p className="text-sm text-slate-500 mt-1">{x.school_address}</p>}<span className="mt-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-100"><span className="material-symbols-outlined text-[14px]">calendar_month</span>{S.exam_type}{" · "}{S.year}{S.term ? ` · ${S.term}` : ""}</span></div></div><div className="md:text-right"><h4 className="text-xl font-bold text-slate-900">{x.student.name}</h4><dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm md:justify-items-end">{x.student.admission_no && <><dt className="text-slate-400 font-medium">Admission no.:</dt><dd className="font-mono text-slate-900">{x.student.admission_no}</dd></>}<dt className="text-slate-400 font-medium">Class:</dt><dd className="font-medium text-slate-900">{S.class_label}{S.sub_class ? ` ${S.sub_class}` : ""}</dd>{S.class_teacher && <><dt className="text-slate-400 font-medium">Class teacher:</dt><dd className="font-medium text-slate-900">{S.class_teacher}</dd></>}</dl></div></header><div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-200 border-b border-slate-200"><div className="p-5 text-center"><p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Average</p><p className="text-3xl font-extrabold text-slate-900">{S.average ?? "-"}{S.average !== null && "%"}</p></div><div className="p-5 text-center"><p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Overall grade</p><p className="text-3xl font-extrabold text-primary">{S.overall_grade || "-"}</p></div><div className="p-5 text-center"><p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Class position</p><p className="text-3xl font-extrabold text-slate-900">{S.rank_class ?? "-"}{S.class_size ? <span className="text-lg align-top text-slate-400 font-bold">/{S.class_size}</span> : null}</p><p className="text-xs text-slate-500 mt-1">{Z0(S.rank_class, S.class_size)}</p></div><div className="p-5 text-center">{S.sub_class ? <><p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">{"Sub-class "}{S.sub_class}</p><p className="text-3xl font-extrabold text-slate-900">{S.rank_sub ?? "-"}{S.sub_size ? <span className="text-lg align-top text-slate-400 font-bold">/{S.sub_size}</span> : null}</p><p className="text-xs text-slate-500 mt-1">{Z0(S.rank_sub, S.sub_size)}</p></> : <><p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Subjects</p><p className="text-3xl font-extrabold text-slate-900">{S.subjects}</p></>}</div></div><div className="p-6 md:p-8"><h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2"><span className="material-symbols-outlined text-primary">table_chart</span>Subject breakdown</h4><div className="overflow-x-auto rounded-lg border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-xs border-b border-slate-200"><tr><th className="px-5 py-3">Subject</th><th className="px-5 py-3 text-center">Marks</th><th className="px-5 py-3 text-center">Out of</th><th className="px-5 py-3 text-center">Total %</th><th className="px-5 py-3 text-center">Grade</th><th className="px-5 py-3 hidden md:table-cell print:table-cell">Remarks</th></tr></thead><tbody className="divide-y divide-slate-200">{S.rows.map(V => <tr key={V.subject}><td className="px-5 py-3 font-medium text-slate-900">{V.subject}</td><td className="px-5 py-3 text-center text-slate-700">{V.marks}</td><td className="px-5 py-3 text-center text-slate-500">{V.max}</td><td className="px-5 py-3 text-center font-bold text-slate-900">{V.percent}</td><td className="px-5 py-3 text-center"><span className={`inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-full font-bold text-xs ${Bk(V.percent)}`}>{V.grade || "-"}</span></td><td className="px-5 py-3 text-slate-500 text-xs hidden md:table-cell print:table-cell">{V.remark}</td></tr>)}</tbody><tfoot className="bg-slate-50 border-t border-slate-200 font-semibold text-slate-900"><tr><td className="px-5 py-3">Total</td><td className="px-5 py-3 text-center font-bold text-primary text-base" colSpan={2}>{S.total}<span className="text-xs font-normal text-slate-400">{" / "}{S.total_max}</span></td><td className="px-5 py-3 text-center font-bold text-primary">{S.average ?? "-"}</td><td className="px-5 py-3 text-center">{S.overall_grade || "-"}</td><td className="hidden md:table-cell print:table-cell" /></tr></tfoot></table></div><div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8"><div className="bg-slate-50 p-6 rounded-lg border border-slate-100"><h5 className="font-bold text-slate-900 mb-3 text-sm uppercase tracking-wider">Class teacher's remarks</h5>{S.class_teacher_comment ? <p className="text-sm text-slate-700 whitespace-pre-wrap pt-1">{S.class_teacher_comment}</p> : <div className="space-y-6 pt-2"><div className="border-b border-slate-300" /><div className="border-b border-slate-300" /></div>}<div className="mt-6 flex justify-between text-xs text-slate-500"><span>{S.class_teacher || "Class teacher"}</span><span>Signature: ____________</span></div></div><div className="flex flex-col justify-end gap-6 px-2">{S.head_teacher_comment && <div><p className="text-xs font-semibold text-slate-400 uppercase mb-1">Head teacher's remarks</p><p className="text-sm text-slate-700 whitespace-pre-wrap">{S.head_teacher_comment}</p></div>}<div className="flex items-end justify-between"><div><p className="text-xs font-semibold text-slate-400 uppercase">Date</p><p className="text-sm font-medium text-slate-900">{new Date().toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric"
                    })}</p></div><div className="text-right"><p className="text-xs font-semibold text-slate-400 uppercase">Head teacher's signature</p><div className="h-8 w-40 border-b border-slate-300" />{x.head_teacher && <p className="text-xs text-slate-500 mt-1">{x.head_teacher}</p>}</div></div></div></div></div>{(x.can_comment?.class_teacher || x.can_comment?.head_teacher) && S.exam_type_id && <div className="print:hidden border-t border-slate-200 p-5 space-y-4 bg-white"><p className="text-sm font-bold text-slate-900">Comments on this report</p>{x.can_comment?.class_teacher && <div><label className={Te}>Class teacher's comment</label><textarea className={xe} rows={3} maxLength={600} value={T[O(S)]?.ct ?? (S.class_teacher_comment || "")} onChange={V => k({
              ...T,
              [O(S)]: {
                ...T[O(S)],
                ct: V.target.value
              }
            })} /><button type="button" className="mt-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold" onClick={() => B(S, "class_teacher_comment")}>Save comment</button></div>}{x.can_comment?.head_teacher && <div><label className={Te}>Head teacher's comment</label><textarea className={xe} rows={3} maxLength={600} value={T[O(S)]?.ht ?? (S.head_teacher_comment || "")} onChange={V => k({
              ...T,
              [O(S)]: {
                ...T[O(S)],
                ht: V.target.value
              }
            })} /><button type="button" className="mt-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold" onClick={() => B(S, "head_teacher_comment")}>Save comment</button></div>}</div>}<footer className="bg-slate-50 border-t border-slate-200 p-3 text-center"><p className="text-xs text-slate-400">Generated by MYSCHOOL. Positions are by average over this exam type.</p></footer></article>)}</div> : <p className={`${ye} p-8 text-center text-sm text-slate-500 print:hidden`}>{value ? `Search for a student to see their ${C} results.` : "Choose the exam first, then search for the student."}</p>}</div>;
};

export const Ba = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const eg = {
  PRIMARY: "Primary & O-Level",
  "A-Level": "A-Level"
};

export const Pk = {
  MOBILE_MONEY: "Mobile money",
  BANK: "Bank"
};

export const Ua = () => {
  const a = localStorage.getItem("token");
  return {
    Authorization: a ? `Bearer ${a}` : ""
  };
};

export const il = (a, n) => a?.response?.data?.message || n;

export const tg = a => new Date(a + "T00:00:00Z").toLocaleDateString("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC"
});

export const hm = "bg-white rounded-xl shadow-sm border border-slate-200/50 overflow-hidden";

export const oa = "text-xs font-semibold text-slate-500 uppercase tracking-wider";

export const xs = "w-full bg-slate-50 border border-transparent rounded-lg py-2.5 px-4 text-sm focus:bg-white focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all";

export const qu = "inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all";

export const Gk = [{
  title: "School & levels",
  text: "Name, location and which levels you offer (Primary, O-Level, A-Level), and whether you take day scholars, boarders or both.",
  icon: "domain",
  to: "/configuration",
  edit: true
}, {
  title: "Classes",
  text: "Add, rename or remove classes such as Grade 1 or Form 4, and their sub-classes.",
  icon: "meeting_room",
  to: "/admin-dashboard/classes",
  edit: false
}, {
  title: "Class level setup",
  text: "Add or change the class levels the school teaches (Grade 1 to 7, Form 1 to 4).",
  icon: "payments",
  to: "/configuration/class-fees",
  edit: true
}, {
  title: "Grading scale",
  text: "Use the NECTA scale or set your own grade ranges and points for each level.",
  icon: "grade",
  to: "/configuration/grading-scale",
  edit: true
}];

export const Vk = () => {
  const a = useNavigate();
  const [n, r] = React.useState("");
  const o = async c => {
    if (!c.edit) {
      return a(c.to);
    }
    r(c.title);
    try {
      const m = JSON.parse(localStorage.getItem("user") || "null");
      const h = m?.school_id || m?.school?.id;
      const x = await axios.get(`${Ba}/api/school/${h}`, {
        headers: Ua()
      });
      const p = x.data.school || x.data;
      let g = p.school_levels;
      if (typeof g == "string") {
        try {
          g = JSON.parse(g);
        } catch {
          g = [];
        }
      }
      localStorage.setItem("school", JSON.stringify({
        ...p,
        school_levels: Array.isArray(g) ? g : []
      }));
      a(c.to);
    } catch (m) {
      toast.error(il(m, "Could not open this page"));
    } finally {
      r("");
    }
  };
  return <section className={hm}><div className="p-8 space-y-6"><div><h3 className="text-lg font-bold text-slate-900">School Setup</h3><p className="text-sm text-slate-500">Change what you chose when the school was first set up.</p></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Gk.map(c => <button type="button" disabled={n === c.title} onClick={() => o(c)} className="text-left flex gap-4 p-4 rounded-xl border border-slate-200 hover:border-primary/40 hover:bg-slate-50 transition-colors disabled:opacity-60" key={c.title}><span className="material-symbols-outlined text-primary text-2xl">{c.icon}</span><span><span className="block font-semibold text-slate-900">{c.title}</span><span className="block text-sm text-slate-500 mt-0.5">{c.text}</span></span></button>)}</div></div></section>;
};

export const AdminDashboardSettingsPage = () => {
  const [a, n] = React.useState(new Date().getFullYear());
  const [r, o] = React.useState(null);
  const [c, m] = React.useState("");
  const [h, x] = React.useState(null);
  const [p, g] = React.useState("");
  const [value, b] = React.useState(2);
  const [j, C] = React.useState(false);
  const [N, w] = React.useState(null);
  const [_, T] = React.useState(false);
  const [k, O] = React.useState("");
  const [B, S] = React.useState([]);
  const [M, V] = React.useState([]);
  const [ee, le] = React.useState([]);
  const [U, X] = React.useState(true);
  const [P, A] = React.useState(false);
  const z = React.useCallback(async D => {
    try {
      const L = await axios.get(`${Ba}/api/term/overview`, {
        headers: Ua(),
        params: {
          year: D
        }
      });
      o(L.data);
      m("");
      if (L.data.setting) {
        b(L.data.setting.terms_per_year);
      }
    } catch (L) {
      m(L?.response?.data?.code === "MODULE_DISABLED" ? "The Results module is not enabled for your school, so terms can't be managed." : il(L, "Failed to load terms"));
    }
  }, []);
  const R = React.useCallback(async () => {
    try {
      const D = await axios.get(`${Ba}/api/finance/settings`, {
        headers: Ua()
      });
      x(D.data);
      O(D.data.installments ? String(D.data.installments) : "");
      S(D.data.mobile_money_accounts);
      V(D.data.bank_accounts);
      le(D.data.accepted_methods);
      X(D.data.allow_partial_payments);
      g("");
    } catch (D) {
      g(D?.response?.data?.code === "MODULE_DISABLED" ? "The Finance module is not enabled for your school, so financial rules can't be set." : il(D, "Failed to load financial settings"));
    }
  }, []);
  React.useEffect(() => {
    z(a);
  }, [a, z]);
  React.useEffect(() => {
    R();
  }, [R]);
  const $ = async () => {
    C(true);
    try {
      await axios.put(`${Ba}/api/term/settings`, {
        terms_per_year: value
      }, {
        headers: Ua()
      });
      toast.success("Terms per year saved");
      await Promise.all([z(a), R()]);
    } catch (D) {
      toast.error(il(D, "Failed to save"));
    } finally {
      C(false);
    }
  };
  const q = async () => {
    if (N) {
      T(true);
      try {
        if (N.id) {
          await axios.put(`${Ba}/api/term/${N.id}`, {
            name: N.name,
            term_order: N.order,
            start_date: N.start,
            end_date: N.end
          }, {
            headers: Ua()
          });
        } else {
          await axios.post(`${Ba}/api/term/create-term`, {
            name: N.name,
            term_order: N.order,
            year: a,
            start_date: N.start,
            end_date: N.end,
            school_level: N.group
          }, {
            headers: Ua()
          });
        }
        toast.success(N.id ? "Term updated" : "Term added");
        w(null);
        await z(a);
      } catch (D) {
        toast.error(il(D, "Failed to save term"));
      } finally {
        T(false);
      }
    }
  };
  const Q = async D => {
    if (window.confirm(`Delete ${D.name} (${a})?`)) {
      try {
        await axios.delete(`${Ba}/api/term/${D.id}`, {
          headers: Ua()
        });
        toast.success("Term deleted");
        await z(a);
      } catch (L) {
        toast.error(il(L, "Failed to delete term"));
      }
    }
  };
  const he = async () => {
    A(true);
    try {
      const D = {
        accepted_methods: ee,
        allow_partial_payments: U,
        mobile_money_accounts: ee.includes("MOBILE_MONEY") ? B : h?.mobile_money_accounts || [],
        bank_accounts: ee.includes("BANK") ? M : h?.bank_accounts || []
      };
      if (k) {
        D.installments = Number(k);
      }
      const L = await axios.put(`${Ba}/api/finance/settings`, D, {
        headers: Ua()
      });
      x(L.data);
      toast.success("Financial configuration saved");
    } catch (D) {
      toast.error(il(D, "Failed to save"));
    } finally {
      A(false);
    }
  };
  const ge = D => le(L => L.includes(D) ? L.filter(Y => Y !== D) : [...L, D]);
  const H = r?.setting?.terms_per_year ?? 0;
  const te = !!h && (U !== h.allow_partial_payments || k !== "" && k !== String(h.installments ?? "") || JSON.stringify(B) !== JSON.stringify(h.mobile_money_accounts) || JSON.stringify(M) !== JSON.stringify(h.bank_accounts) || ee.slice().sort().join() !== h.accepted_methods.slice().sort().join());
  const I = D => {
    const L = (r?.terms || []).filter(Y => Y.school_level === D);
    return <div className="space-y-3" key={D}><p className={oa}>{eg[D]}</p><div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">{Array.from({
          length: H
        }, (Y, Z) => Z + 1).map(Y => {
          const Z = L.find(pe => pe.term_order === Y);
          return N && N.group === D && N.order === Y && N ? <div className="p-4 bg-slate-50 space-y-3" key={Y}><div className="grid grid-cols-1 sm:grid-cols-3 gap-3"><div className="space-y-1"><label className={oa}>Name</label><input className={xs} value={N.name} maxLength={50} onChange={pe => w({
                  ...N,
                  name: pe.target.value
                })} /></div><div className="space-y-1"><label className={oa}>Opens</label><input className={xs} type="date" min={`${a}-01-01`} max={`${a}-12-31`} value={N.start} onChange={pe => w({
                  ...N,
                  start: pe.target.value
                })} /></div><div className="space-y-1"><label className={oa}>Closes</label><input className={xs} type="date" min={`${a}-01-01`} max={`${a}-12-31`} value={N.end} onChange={pe => w({
                  ...N,
                  end: pe.target.value
                })} /></div></div><div className="flex justify-end gap-2"><button type="button" className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-700" onClick={() => w(null)}>Cancel</button><button type="button" className={qu} disabled={_ || !N.name.trim() || !N.start || !N.end} onClick={q}>{_ ? "Saving..." : "Save term"}</button></div></div> : <div className="px-4 py-3 flex items-center justify-between gap-4" key={Y}>{Z ? <><div className="min-w-0"><p className="text-sm font-semibold text-slate-800 truncate">{Z.name}</p><p className="text-xs text-slate-500">{tg(Z.start_date)}{" – "}{tg(Z.end_date)}</p></div><div className="flex items-center gap-1 shrink-0"><button type="button" className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5" title="Edit" onClick={() => w({
                  group: D,
                  order: Y,
                  id: Z.id,
                  name: Z.name,
                  start: Z.start_date,
                  end: Z.end_date
                })}><span className="material-symbols-outlined text-lg">edit</span></button><button type="button" className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50" title="Delete" onClick={() => Q(Z)}><span className="material-symbols-outlined text-lg">delete</span></button></div></> : <><p className="text-sm text-slate-400">{"Term "}{Y}{" – not set for "}{a}</p><button type="button" className="text-sm font-semibold text-primary hover:underline" onClick={() => w({
                group: D,
                order: Y,
                name: `Term ${Y}`,
                start: "",
                end: ""
              })}>Add dates</button></>}</div>;
        })}</div></div>;
  };
  return <><ToastContainer position="top-right" autoClose={3e3} /><div className="pt-4 pb-12 px-12 overflow-y-auto"><div className="mb-10"><h2 className="text-2xl font-bold text-slate-900 tracking-tight">School Settings</h2><p className="text-slate-500 text-sm mt-1">Manage your school setup, academic calendar and how fees are collected.</p></div><div className="space-y-8"><Vk /><section className={hm}><div className="p-8 space-y-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><h3 className="text-lg font-bold text-slate-900">Term Management</h3><p className="text-sm text-slate-500">Terms follow the calendar year, so set the dates again each year.</p></div><div className="flex items-center gap-2"><button type="button" className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50" onClick={() => n(D => D - 1)} aria-label="Previous year"><span className="material-symbols-outlined text-lg">chevron_left</span></button><span className="min-w-16 text-center text-sm font-bold text-slate-800">{a}</span><button type="button" className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50" onClick={() => n(D => D + 1)} aria-label="Next year"><span className="material-symbols-outlined text-lg">chevron_right</span></button></div></div>{c && <div className="rounded-lg border border-amber-200 bg-amber-50 text-amber-800 px-4 py-3 text-sm">{c}</div>}{r && <><div className="flex items-center gap-3 p-3 bg-primary/5 rounded-lg border border-primary/10"><span className="material-symbols-outlined text-primary">event_available</span><span className="text-sm font-semibold text-slate-700">{r.current_terms.length ? "Current term: " + r.current_terms.map(D => `${D.name} ${D.year} (${eg[D.school_level]})`).join(", ") : "No term is running today"}</span></div><div className="flex flex-wrap items-end gap-3"><div className="space-y-1.5 w-full sm:w-64"><label className={oa}>Terms per year</label><VeComponent className={xs} value={value} onChange={D => b(Number(D.target.value))}><option value={1}>1 term</option><option value={2}>2 terms</option><option value={3}>3 terms</option><option value={4}>4 terms</option></VeComponent></div><button type="button" className={qu} disabled={j || value === r.setting?.terms_per_year} onClick={$}>{j ? "Saving..." : r.setting ? "Update" : "Save"}</button></div>{!r.setting && <p className="text-sm text-slate-500">Choose how many terms your school has to start adding dates.</p>}{r.setting && r.groups.map(I)}{r.setting && !r.groups.length && <p className="text-sm text-slate-500">Add the school levels you offer in School Profile first.</p>}</>}</div></section><section className={hm}><div className="p-8 space-y-6"><div><h3 className="text-lg font-bold text-slate-900">Financial Configuration</h3><p className="text-sm text-slate-500">These rules apply every time a fee payment is recorded. Amounts are in Tanzanian shillings (TSh).</p></div>{p && <div className="rounded-lg border border-amber-200 bg-amber-50 text-amber-800 px-4 py-3 text-sm">{p}</div>}{h && <><div className="space-y-3"><label className={oa}>Payment plan: number of instalments</label><div className="flex items-center gap-3"><input className={`${xs} max-w-[120px]`} type="number" min={1} max={h.max_installments} value={k} placeholder="e.g. 4" onChange={D => O(D.target.value)} /><p className="text-xs text-slate-500">{"School fees are split into this many payments (1 to "}{h.max_installments}). You name each instalment and set its amount in the fee structure on the Finances page.</p></div></div><div className="space-y-3"><label className={oa}>Accepted payment methods</label><div className="flex flex-wrap gap-3">{h.all_methods.map(D => <label className="relative flex items-center cursor-pointer" key={D}><input className="peer sr-only" type="checkbox" checked={ee.includes(D)} onChange={() => ge(D)} /><div className="px-6 py-2.5 rounded-full border border-slate-200 bg-white text-slate-600 peer-checked:bg-primary/10 peer-checked:border-primary peer-checked:text-primary transition-all font-medium text-sm">{Pk[D] || D}</div></label>)}</div>{!ee.length && <p className="text-xs text-red-600">Choose at least one method.</p>}<p className="text-xs text-slate-500">Cash is not accepted. Parents pay by mobile money or into a bank account.</p></div>{ee.includes("MOBILE_MONEY") && <div className="space-y-3"><label className={oa}>Mobile money: operator and number to pay</label>{B.map((D, L) => <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1.4fr_auto] gap-2" key={L}><VeComponent className={xs} value={D.operator} onChange={Y => S(Z => Z.map((ue, pe) => pe === L ? {
                    ...ue,
                    operator: Y.target.value
                  } : ue))}><option value="">Operator (MNO)</option>{h.operators.map(Y => <option value={Y} key={Y}>{Y}</option>)}</VeComponent><input className={xs} placeholder="Pay / lipa number" value={D.number} onChange={Y => S(Z => Z.map((ue, pe) => pe === L ? {
                    ...ue,
                    number: Y.target.value
                  } : ue))} /><input className={xs} placeholder="Registered name" value={D.account_name} onChange={Y => S(Z => Z.map((ue, pe) => pe === L ? {
                    ...ue,
                    account_name: Y.target.value
                  } : ue))} /><button type="button" className="px-3 text-slate-400 hover:text-red-600" onClick={() => S(Y => Y.filter((Z, ue) => ue !== L))} aria-label="Remove"><span className="material-symbols-outlined">delete</span></button></div>)}<button type="button" className="text-sm font-semibold text-primary" onClick={() => S(D => [...D, {
                  operator: "",
                  number: "",
                  account_name: ""
                }])}>+ Add mobile money number</button></div>}{ee.includes("BANK") && <div className="space-y-3"><label className={oa}>Bank: account number and account name to pay into</label>{M.map((D, L) => <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr_1.4fr_1fr_auto] gap-2" key={L}><input className={xs} placeholder="Bank (e.g. CRDB BANK)" value={D.bank} onChange={Y => V(Z => Z.map((ue, pe) => pe === L ? {
                    ...ue,
                    bank: Y.target.value
                  } : ue))} /><input className={xs} placeholder="Account number" value={D.account_no} onChange={Y => V(Z => Z.map((ue, pe) => pe === L ? {
                    ...ue,
                    account_no: Y.target.value
                  } : ue))} /><input className={xs} placeholder="Account name" value={D.account_name} onChange={Y => V(Z => Z.map((ue, pe) => pe === L ? {
                    ...ue,
                    account_name: Y.target.value
                  } : ue))} /><input className={xs} placeholder="For (optional, e.g. Boarding)" value={D.purpose} onChange={Y => V(Z => Z.map((ue, pe) => pe === L ? {
                    ...ue,
                    purpose: Y.target.value
                  } : ue))} /><button type="button" className="px-3 text-slate-400 hover:text-red-600" onClick={() => V(Y => Y.filter((Z, ue) => ue !== L))} aria-label="Remove"><span className="material-symbols-outlined">delete</span></button></div>)}<button type="button" className="text-sm font-semibold text-primary" onClick={() => V(D => [...D, {
                  bank: "",
                  account_no: "",
                  account_name: "",
                  purpose: ""
                }])}>+ Add bank account</button></div>}<label className="flex items-start gap-3 cursor-pointer"><input className="mt-1" type="checkbox" checked={U} onChange={D => X(D.target.checked)} /><div><p className="text-sm font-semibold text-slate-700">Allow part payments</p><p className="text-xs text-slate-500">When off, every payment must clear the student's whole remaining balance.</p></div></label><div className="flex justify-end"><button type="button" className={qu} disabled={P || !ee.length || !te} onClick={he}><span className="material-symbols-outlined text-lg">save</span>{P ? "Saving..." : "Save financial rules"}</button></div></>}</div></section></div></div></>;
};
