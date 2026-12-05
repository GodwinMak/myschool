// @ts-nocheck
import { useSearchParams } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL, apiMessage, authHeaders } from "./AdminDashboardLayout";
import { Hr } from "./AdminDashboardAcademicExamTypesPage";
import { $k, Dk, Lk, Mk, Rk } from "./AdminDashboardAcademicExamsByIdMarksPage";

export const Fb = {
  PRIMARY: "Primary",
  "O-Level": "O-Level",
  "A-Level": "A-Level"
};

export const Tk = {
  PRIMARY: "child_care",
  "O-Level": "menu_book",
  "A-Level": "school"
};

export const Ak = a => a.school_level === "A-Level" ? "A-Level" : "Primary and O-Level";

export const mm = {
  CURRENT: {
    text: "Current",
    cls: "bg-green-100 text-green-700"
  },
  UPCOMING: {
    text: "Upcoming",
    cls: "bg-blue-50 text-blue-700"
  },
  ENDED: {
    text: "Ended · view only",
    cls: "bg-slate-100 text-slate-600"
  }
};

export const AdminDashboardAcademicExamsPage = () => {
  const [a, n] = useSearchParams();
  const [opt, o] = React.useState(null);
  const [exams, m] = React.useState([]);
  const [h, x] = React.useState(false);
  const p = a.get("term") || "";
  const g = a.get("cls") || "";
  const y = a.get("level") || "";
  React.useEffect(() => {
    axios.get(`${API_BASE_URL}/api/exam/options`, {
      headers: authHeaders()
    }).then(k => o(k.data)).catch(k => toast.error(apiMessage(k, "Could not load terms and classes")));
  }, []);
  const term = opt?.terms.find(k => k.id === p) || null;
  const cls = opt?.classes.find(k => k.id === g) || null;
  const level = y || cls?.school_level || "";
  const N = Number(a.get("year")) || term?.year || Number(opt?.today.slice(0, 4)) || new Date().getFullYear();
  const reload = React.useCallback(async () => {
    if (opt) {
      try {
        const k = await axios.get(`${API_BASE_URL}/api/exam`, {
          headers: authHeaders(),
          params: {
            exam_year: N
          }
        });
        m(k.data.exams);
      } catch (k) {
        toast.error(apiMessage(k, "Could not load exams"));
      }
    }
  }, [opt, N]);
  React.useEffect(() => {
    reload();
  }, [reload]);
  const _ = k => n(k);
  const T = <nav className="flex flex-wrap items-center gap-1 text-sm text-slate-500 print:hidden"><button type="button" className="hover:text-primary" onClick={() => _({
      year: String(N)
    })}>{"Terms "}{N}</button>{term && <><span>›</span><button type="button" className="hover:text-primary" onClick={() => _({
        year: String(N),
        term: term.id
      })}>{term.name}</button></>}{term && level && <><span>›</span><button type="button" className="hover:text-primary" onClick={() => _({
        year: String(N),
        term: term.id,
        level
      })}>{Fb[level] || level}</button></>}{term && cls && <><span>›</span><span className="font-semibold text-slate-800">{cls.label}</span></>}</nav>;
  return <Hr title="Exams and marks" help="Choose a term, then a level, then a class. Exams of a term that has ended can be viewed but not changed.">{opt ? <>{T}{term ? level ? cls ? <Mk opt={opt} term={term} cls={cls} exams={exams} onCreate={() => x(true)} reload={reload} /> : <Lk opt={opt} term={term} level={level} exams={exams} onPick={k => _({
        year: String(N),
        term: term.id,
        level,
        cls: k
      })} /> : <Dk opt={opt} term={term} exams={exams} onPick={k => _({
        year: String(N),
        term: term.id,
        level: k
      })} /> : <Rk opt={opt} year={N} exams={exams} onYear={k => _({
        year: String(k)
      })} onPick={k => _({
        year: String(k.year),
        term: k.id
      })} />}{h && term && cls && <$k opt={opt} term={term} cls={cls} onClose={() => x(false)} onDone={() => {
        x(false);
        return reload();
      }} />}</> : <p className="text-sm text-slate-500">Loading...</p>}</Hr>;
};
