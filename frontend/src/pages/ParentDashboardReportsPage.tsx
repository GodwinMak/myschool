// @ts-nocheck
import { useSearchParams } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { As, Mb, Ur, fn, gs, tc, xn } from "./ParentDashboardHomePage";

export function ParentDashboardReportsPage() {
  const {
    data,
    error
  } = tc();
  const [r, o] = useSearchParams();
  const [c, m] = React.useState(null);
  const [h, x] = React.useState("");
  const [p, g] = React.useState(false);
  const value = r.get("child") || data?.children[0]?.id || "";
  React.useEffect(() => {
    if (value) {
      m(null);
      x("");
      axios.get(`${xn}/api/parent/portal/children/${value}/report`, {
        headers: fn()
      }).then(j => m(j.data)).catch(j => x(Ur(j, "Could not load the report cards")));
    }
  }, [value]);
  const b = async j => {
    if (c) {
      g(true);
      try {
        const {
          openReportPdf
        } = await import("../pdf/ReportCardPdf");
        await openReportPdf(c, j);
      } finally {
        g(false);
      }
    }
  };
  return error ? <div className="p-8 text-sm text-red-600">{error}</div> : data ? data.children.length ? <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6"><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Exam reports</h2><Mb value={value} onChange={j => o({
      child: j
    })}>{data.children}</Mb>{h ? <div className="text-sm text-red-600">{h}</div> : c ? c.reports.length === 0 ? <As text={`No exam results for ${c.student.name} yet.`} /> : c.reports.map((j, C) => <div className={`${gs} overflow-hidden`} key={C}><div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40"><div><h3 className="font-bold text-slate-900 dark:text-white">{j.exam_type}{" · "}{j.year}{j.term ? ` · ${j.term}` : ""}</h3><p className="text-xs text-slate-500">{j.class_label}{j.sub_class ? ` ${j.sub_class}` : ""}{j.class_teacher ? ` · Class teacher ${j.class_teacher}` : ""}</p></div><button disabled={p} onClick={() => b([j])} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium disabled:opacity-60">Download PDF</button></div><div className="grid grid-cols-2 sm:grid-cols-4 text-center border-b border-slate-100 dark:border-slate-800">{[["Average", j.average === null ? "—" : `${j.average}%`], ["Overall grade", j.overall_grade || "—"], ["Position", j.rank_class ? `${j.rank_class} of ${j.class_size}` : "—"], ["Subjects", String(j.subjects)]].map(([N, w]) => <div className="p-3" key={N}><p className="text-xs uppercase text-slate-500">{N}</p><p className="text-lg font-bold">{w}</p></div>)}</div><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs uppercase text-slate-500"><th className="p-3">Subject</th><th className="p-3 text-center">Marks</th><th className="p-3 text-center">%</th><th className="p-3 text-center">Grade</th><th className="p-3">Remark</th></tr></thead><tbody>{j.rows.map(N => <tr className="border-t border-slate-100 dark:border-slate-800" key={N.subject}><td className="p-3 font-medium">{N.subject}</td><td className="p-3 text-center">{N.marks}/{N.max}</td><td className="p-3 text-center">{N.percent}</td><td className="p-3 text-center font-bold">{N.grade || "—"}</td><td className="p-3 text-slate-500">{N.remark}</td></tr>)}</tbody></table></div>{(j.class_teacher_comment || j.head_teacher_comment) && <div className="p-4 border-t border-slate-100 dark:border-slate-800 grid sm:grid-cols-2 gap-4 text-sm">{j.class_teacher_comment && <div><p className="text-xs uppercase text-slate-500 mb-1">Class teacher's comment</p><p className="whitespace-pre-wrap">{j.class_teacher_comment}</p></div>}{j.head_teacher_comment && <div><p className="text-xs uppercase text-slate-500 mb-1">Head teacher's comment</p><p className="whitespace-pre-wrap">{j.head_teacher_comment}</p></div>}</div>}</div>) : <div className="text-sm text-slate-500">Loading...</div>}</div> : <div className="p-8"><As text="No children are linked to your account yet." /></div> : <div className="p-8 text-sm text-slate-500">Loading...</div>;
}
