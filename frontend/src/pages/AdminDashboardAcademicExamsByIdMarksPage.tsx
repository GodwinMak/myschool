// @ts-nocheck
import { Link } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useParams } from "react-router-dom";
import { API_BASE_URL, Te, apiMessage, authHeaders, mb, usePermissions, xe, ye } from "./AdminDashboardLayout";
import { Ak, Fb, Tk, mm } from "./AdminDashboardAcademicExamsPage";
import { Rt, js } from "./SystemAdminDashboardSchoolsPage";
import { VeComponent } from "./LandingPage";
import { Hr } from "./AdminDashboardAcademicExamTypesPage";

export const ZmComponent = ({
  onClick,
  children,
  muted
}) => <button type="button" onClick={onClick} className={`${ye} p-6 text-left flex flex-col gap-3 hover:border-primary/50 hover:shadow-md transition-all ${muted ? "bg-slate-50/60" : ""}`}>{children}</button>;

export const Rk = ({
  opt,
  year,
  exams,
  onYear,
  onPick
}) => {
  const m = opt.terms.filter(h => h.year === year).sort((h, x) => +(h.school_level === "A-Level") - +(x.school_level === "A-Level") || h.term_order - x.term_order);
  return <div className="space-y-4"><div className="flex items-center gap-2"><button type="button" aria-label="Previous year" className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50" onClick={() => onYear(year - 1)}>‹</button><span className="text-lg font-bold w-16 text-center">{year}</span><button type="button" aria-label="Next year" className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50" onClick={() => onYear(year + 1)}>›</button></div>{m.length === 0 ? <p className={`${ye} p-8 text-center text-sm text-slate-500`}>{"No terms set for "}{year}.{" "}<Link className="text-primary font-semibold" to="/admin-dashboard/settings">Set up the terms</Link>{" "}first.</p> : <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">{m.map(h => {
        const x = exams.filter(g => g.term_id === h.id).length;
        const p = mm[h.status];
        return <ZmComponent onClick={() => onPick(h)} muted={h.status === "ENDED"} key={h.id}><div className="flex items-start justify-between gap-2"><h3 className="text-lg font-bold text-slate-900">{h.name}</h3><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${p.cls}`}>{p.text}</span></div><p className="text-sm text-slate-500">{Ak(h)}</p><p className="text-sm text-slate-600">{h.start_date}{" to "}{h.end_date}</p><p className="text-sm font-semibold text-primary">{x}{" exam"}{x === 1 ? "" : "s"}</p></ZmComponent>;
      })}</div>}</div>;
};

export const Dk = ({
  opt,
  term,
  exams,
  onPick
}) => {
  const m = (term.school_level === "A-Level" ? ["A-Level"] : ["PRIMARY", "O-Level"]).filter(h => opt.classes.some(x => x.school_level === h));
  return <div className="space-y-4"><Bm term={term} />{m.length === 0 ? <p className={`${ye} p-8 text-center text-sm text-slate-500`}>No classes for this calendar yet.</p> : <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">{m.map(h => {
        const x = new Set(opt.classes.filter(g => g.school_level === h).map(g => g.id));
        const p = exams.filter(g => g.term_id === term.id && x.has(g.class_level_id)).length;
        return <ZmComponent onClick={() => onPick(h)} key={h}><div className="p-3 rounded-lg bg-primary/10 text-primary w-fit"><span className="material-symbols-outlined text-3xl">{Tk[h]}</span></div><h3 className="text-lg font-bold text-slate-900">{Fb[h]}</h3><p className="text-sm text-slate-500">{x.size}{" class"}{x.size === 1 ? "" : "es"}{" · "}{p}{" exam"}{p === 1 ? "" : "s"}</p></ZmComponent>;
      })}</div>}</div>;
};

export const Lk = ({
  opt,
  term,
  level,
  exams,
  onPick
}) => {
  const m = opt.classes.filter(h => h.school_level === level);
  return <div className="space-y-4"><Bm term={term} /><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">{m.map(h => {
        const x = exams.filter(g => g.term_id === term.id && g.class_level_id === h.id);
        const p = x.filter(g => g.results > 0).length;
        return <ZmComponent onClick={() => onPick(h.id)} key={h.id}><h3 className="text-lg font-bold text-slate-900">{h.label}</h3><p className="text-sm text-slate-500">{h.streams.length ? `${h.streams.length} sub-classes` : "Whole class"}</p><p className="text-sm font-semibold text-primary">{x.length}{" exam"}{x.length === 1 ? "" : "s"}{x.length ? ` · ${p} with marks` : ""}</p></ZmComponent>;
      })}{m.length === 0 && <p className="text-sm text-slate-500">No classes at this level.</p>}</div></div>;
};

export const Bm = ({
  term
}) => <div className={`${ye} px-5 py-3 flex flex-wrap items-center gap-3 text-sm`}><span className="font-bold text-slate-900">{term.name}{" "}{term.year}</span><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${mm[term.status].cls}`}>{mm[term.status].text}</span><span className="text-slate-500">{term.start_date}{" to "}{term.end_date}</span>{term.status === "ENDED" && <span className="text-slate-500">This term is over: you can view its exams and results but not create or change them.</span>}</div>;

export const Mk = ({
  opt,
  term,
  cls,
  exams,
  onCreate,
  reload
}) => {
  const h = usePermissions();
  const [value, p] = React.useState("");
  const [g, y] = React.useState("");
  const b = term.status === "ENDED";
  const j = React.useMemo(() => exams.filter(_ => _.term_id === term.id && _.class_level_id === cls.id && (!value || _.exam_type_id === value) && (!g || _.subject_id === g)), [exams, term.id, cls.id, value, g]);
  const C = js(j, [value, g, term.id, cls.id]);
  const N = opt.subjects.filter(_ => opt.offered.some(T => T.subject_id === _.id && T.class_level_id === cls.id));
  const w = async _ => {
    if (window.confirm(`Delete the ${_.exam_type} exam for ${_.subject}${_.sub_class ? " " + _.sub_class : ""}?`)) {
      try {
        try {
          await axios.delete(`${API_BASE_URL}/api/exam/${_.id}`, {
            headers: authHeaders()
          });
        } catch (T) {
          if (T?.response?.data?.code !== "HAS_RESULTS") {
            throw T;
          }
          if (!window.confirm(`${T.response.data.message}

Delete anyway?`)) {
            return;
          }
          await axios.delete(`${API_BASE_URL}/api/exam/${_.id}`, {
            headers: authHeaders(),
            params: {
              force: true
            }
          });
        }
        toast.success("Exam deleted");
        reload();
      } catch (T) {
        toast.error(apiMessage(T, "Could not delete"));
      }
    }
  };
  return <div className="space-y-4"><Bm term={term} /><div className="flex flex-wrap items-center gap-3"><VeComponent className={`${xe} max-w-[220px]`} value={value} onChange={_ => p(_.target.value)}><option value="">All exam types</option>{opt.types.map(_ => <option value={_.id} key={_.id}>{_.name}</option>)}</VeComponent><VeComponent className={`${xe} max-w-[240px]`} value={g} onChange={_ => y(_.target.value)}><option value="">All subjects</option>{N.map(_ => <option value={_.id} key={_.id}>{_.name}</option>)}</VeComponent>{!b && h.can.edit_academic && <button type="button" onClick={onCreate} className="ml-auto px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm inline-flex items-center gap-2"><span className="material-symbols-outlined text-base">add</span>Create exams</button>}</div><div className={`${ye} overflow-x-auto`}><table className="w-full text-left"><thead><tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider"><th className="px-4 py-3 font-semibold">Exam</th><th className="px-4 py-3 font-semibold">Subject</th><th className="px-4 py-3 font-semibold">Sub-class</th><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">Marks entered</th><th className="px-4 py-3" /></tr></thead><tbody className="divide-y divide-slate-100 text-sm">{C.slice.map(_ => <tr className="hover:bg-slate-50/50" key={_.id}><td className="px-4 py-2.5"><span className="font-semibold text-slate-900">{_.exam_type}</span><span className="block text-xs text-slate-400">{"out of "}{_.max_marks}</span></td><td className="px-4 py-2.5">{_.subject}</td><td className="px-4 py-2.5 text-slate-600">{_.sub_class || "Whole class"}</td><td className="px-4 py-2.5 text-slate-600">{_.exam_date}</td><td className="px-4 py-2.5">{_.results}</td><td className="px-4 py-2.5 text-right whitespace-nowrap"><Link to={`/admin-dashboard/academic/exams/${_.id}/marks`} className="px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/10 rounded-lg">{b || !mb(h, _) ? "View marks" : "Enter marks"}</Link>{!b && h.can.edit_academic && <button type="button" className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg" onClick={() => w(_)}>Delete</button>}</td></tr>)}{j.length === 0 && <tr><td colSpan={6} className="px-6 py-10 text-center text-slate-500">{b ? "No exams were held for this class in this term." : "No exams yet." + (h.can.edit_academic ? ' Use "Create exams" to add some.' : "")}</td></tr>}</tbody></table></div>{j.length > 0 && <Rt page={C.page} pageSize={C.pageSize} total={C.total} onPage={C.setPage} onPageSize={C.setPageSize} noun="exams" />}{b && <p className="text-sm text-slate-500">See the results in{" "}<Link className="text-primary font-semibold" to="/admin-dashboard/academic/results">Results and ranking</Link>.</p>}</div>;
};

export const $k = ({
  opt,
  term,
  cls,
  onClose,
  onDone
}) => {
  const [value, h] = React.useState("");
  const x = (opt.events || []).filter(z => z.end_date >= term.start_date && z.start_date <= term.end_date);
  const p = x.find(z => z.id === value);
  const g = p && p.start_date > term.start_date ? p.start_date : term.start_date;
  const y = p && p.end_date < term.end_date ? p.end_date : term.end_date;
  const b = z => {
    h(z);
    const R = x.find(Q => Q.id === z);
    if (!R) {
      return;
    }
    const $ = R.start_date > term.start_date ? R.start_date : term.start_date;
    const q = R.end_date < term.end_date ? R.end_date : term.end_date;
    C(Q => Q >= $ && Q <= q ? Q : $);
  };
  const [j, C] = React.useState(opt.today >= term.start_date && opt.today <= term.end_date ? opt.today : term.start_date);
  const [N, w] = React.useState("100");
  const [_, T] = React.useState("");
  const [k, O] = React.useState("ALL");
  const [B, S] = React.useState([]);
  const [M, V] = React.useState(false);
  const ee = opt.subjects.filter(z => opt.offered.some(R => R.subject_id === z.id && R.class_level_id === cls.id));
  const le = opt.offered.filter(z => z.subject_id === _ && z.class_level_id === cls.id && z.sub_class_level_id).map(z => z.sub_class_level_id);
  const U = le.length > 0;
  const X = _ ? U ? k === "ALL" ? le.length : le.filter(z => B.includes(z)).length : 1 : 0;
  const P = async z => {
    z.preventDefault();
    V(true);
    try {
      const R = await axios.post(`${API_BASE_URL}/api/exam`, {
        term_id: term.id,
        event_id: value,
        exam_date: j,
        max_marks: Number(N),
        subject_id: _,
        class_level_ids: [cls.id],
        sub_class_level_ids: U && k === "CHOSEN" ? B : undefined
      }, {
        headers: authHeaders()
      });
      toast.success(R.data.message + (R.data.skipped ? ` (${R.data.skipped} already existed)` : ""));
      onDone();
    } catch (R) {
      toast.error(apiMessage(R, "Could not create exams"));
    } finally {
      V(false);
    }
  };
  const A = z => S(B.includes(z) ? B.filter(R => R !== z) : [...B, z]);
  return <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" role="dialog" aria-modal="true"><form onSubmit={P} className="bg-white rounded-xl shadow-xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 space-y-4"><div className="flex items-center justify-between"><div><h3 className="text-lg font-bold">Create exams</h3><p className="text-sm text-slate-500">{cls.label}{" · "}{term.name}{" "}{term.year}</p></div><button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700" aria-label="Close">✕</button></div><div><label className={Te}>Exam (from the school calendar)</label><VeComponent className={xe} required={true} value={value} onChange={z => b(z.target.value)} disabled={x.length === 0}><option value="">{x.length === 0 ? "No exam on the calendar in this term" : "Choose the exam"}</option>{x.map(z => <option value={z.id} key={z.id}>{z.title}{" ("}{z.start_date === z.end_date ? z.start_date : `${z.start_date} to ${z.end_date}`})</option>)}</VeComponent>{x.length === 0 ? <p className="text-xs text-amber-700 mt-1">{"Add the exam to the "}<Link to="/admin-dashboard/academic/calendar" className="underline font-medium">school calendar</Link>{" first (kind Exam). It becomes the type of examination."}</p> : <p className="text-xs text-slate-500 mt-1">The exam you choose is the type of examination, and the date stays inside its days.</p>}</div><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label className={Te}>Subject</label><VeComponent className={xe} required={true} value={_} onChange={z => {
            T(z.target.value);
            return S([]);
          }}><option value="">Choose subject</option>{ee.map(z => <option value={z.id} key={z.id}>{z.name}</option>)}</VeComponent></div><div><label className={Te}>Exam date</label><input className={xe} type="date" required={true} min={g} max={y} value={j} onChange={z => C(z.target.value)} /></div><div><label className={Te}>Maximum marks</label><input className={xe} type="number" min={1} max={500} value={N} onChange={z => w(z.target.value)} /></div></div>{ee.length === 0 && <p className="text-sm text-slate-500">{cls.label}{" has no subjects yet. Give it subjects in Subjects → Allocate to classes first."}</p>}{U && <div className="rounded-lg border border-slate-200 p-4 space-y-3"><p className={Te}>Sub-classes</p><div className="flex gap-4 text-sm"><label className="flex items-center gap-2"><input type="radio" checked={k === "ALL"} onChange={() => O("ALL")} />Every sub-class</label><label className="flex items-center gap-2"><input type="radio" checked={k === "CHOSEN"} onChange={() => O("CHOSEN")} />Only chosen sub-classes</label></div>{k === "CHOSEN" && <div className="flex flex-wrap gap-2">{cls.streams.filter(z => le.includes(z.id)).map(z => <button type="button" onClick={() => A(z.id)} className={`px-3 py-1 rounded-full text-sm font-semibold border ${B.includes(z.id) ? "bg-primary text-white border-primary" : "border-slate-200 text-slate-600"}`} key={z.id}>{z.name}</button>)}</div>}</div>}<div className="flex items-center justify-between pt-2"><span className="text-sm text-slate-500">{X > 0 ? `${X} exam${X === 1 ? "" : "s"} will be created` : "Choose a subject"}</span><div className="flex gap-2"><button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-600">Cancel</button><button disabled={M || X === 0 || !j || !value} className="px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm disabled:opacity-60">Create</button></div></div></form></div>;
};

export const AdminDashboardAcademicExamsByIdMarksPage = () => {
  const {
    id: a
  } = useParams();
  const n = usePermissions();
  const [r, o] = React.useState(null);
  const [c, m] = React.useState([]);
  const [h, x] = React.useState({});
  const [p, g] = React.useState(false);
  const y = React.useCallback(async () => {
    try {
      const T = await axios.get(`${API_BASE_URL}/api/exam/${a}/marks`, {
        headers: authHeaders()
      });
      o(T.data.exam);
      m(T.data.students);
      x({});
    } catch (T) {
      toast.error(apiMessage(T, "Could not load the exam"));
    }
  }, [a]);
  React.useEffect(() => {
    y();
  }, [y]);
  const b = c.filter(T => h[T.student_id] !== undefined && h[T.student_id] !== (T.marks === null ? "" : String(T.marks)));
  const j = !!r && mb(n, r);
  const C = r?.term_status === "ENDED" || !j;
  const N = T => T !== "" && (!Number.isFinite(Number(T)) || Number(T) < 0 || Number(T) > (r?.max_marks || 100));
  const w = async () => {
    if (b.some(T => N(h[T.student_id]))) {
      return toast.error(`Marks must be between 0 and ${r?.max_marks}`);
    }
    g(true);
    try {
      await axios.put(`${API_BASE_URL}/api/exam/${a}/marks`, {
        entries: b.map(T => ({
          student_id: T.student_id,
          marks: h[T.student_id] === "" ? null : Number(h[T.student_id])
        }))
      }, {
        headers: authHeaders()
      });
      toast.success("Marks saved");
      await y();
    } catch (T) {
      toast.error(apiMessage(T, "Could not save"));
    } finally {
      g(false);
    }
  };
  const _ = r ? `${r.subject} · ${r.class_label}${r.sub_class ? " " + r.sub_class : ""}` : "Marks";
  return <Hr title={_} help={r ? `${r.exam_type} ${r.exam_year}${r.term ? " · " + r.term : ""} · out of ${r.max_marks}. ${C ? j ? "This term has ended, so the marks can be viewed but not changed." : "You can look at these marks. Only the teacher of this subject can change them." : "Leave a box empty for no mark (for example an absent student)."}` : undefined} actions={<Link to={r ? `/admin-dashboard/academic/exams?year=${r.exam_year}${r.term_id ? "&term=" + r.term_id : ""}&cls=${r.class_level_id}` : "/admin-dashboard/academic/exams"} className="text-sm text-primary font-semibold self-center">Back to exams</Link>}><div className={`${ye} overflow-x-auto`}><table className="w-full text-left"><thead><tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider"><th className="px-4 py-3 font-semibold">Student</th><th className="px-4 py-3 font-semibold">Admission no.</th><th className="px-4 py-3 font-semibold w-40">Marks</th><th className="px-4 py-3 font-semibold w-24">Grade</th></tr></thead><tbody className="divide-y divide-slate-100 text-sm">{c.map(T => {
            const k = h[T.student_id] ?? (T.marks === null ? "" : String(T.marks));
            return <tr key={T.student_id}><td className="px-4 py-2 font-semibold text-slate-900">{T.name}</td><td className="px-4 py-2 text-slate-500">{T.admission_no}</td><td className="px-4 py-2"><input aria-label={`Marks for ${T.name}`} disabled={C} className={`${xe} ${N(k) ? "border-red-400" : ""}`} inputMode="decimal" value={k} onChange={O => x({
                  ...h,
                  [T.student_id]: O.target.value
                })} /></td><td className="px-4 py-2 font-semibold">{T.grade || "-"}</td></tr>;
          })}{c.length === 0 && <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-500">No students in this class yet.</td></tr>}</tbody></table></div>{!C && <div className="flex items-center gap-3"><button type="button" disabled={p || b.length === 0} onClick={w} className="px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm disabled:opacity-60">Save marks</button><span className="text-sm text-slate-500">{b.length ? `${b.length} changed` : "No changes"}</span></div>}</Hr>;
};
