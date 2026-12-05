// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL, apiMessage, authHeaders } from "./AdminDashboardLayout";
import { Hr } from "./AdminDashboardAcademicExamTypesPage";
import { Fk, Yk } from "./AdminDashboardSettingsPage";

export const Bk = a => a >= 75 ? "bg-green-100 text-green-700" : a >= 65 ? "bg-blue-50 text-blue-600" : a >= 45 ? "bg-yellow-50 text-yellow-700" : "bg-red-50 text-red-600";

export const Z0 = (a, n) => a && n ? `Top ${Math.max(1, Math.ceil(a / n * 100))}%` : "";

export const Uk = a => {
  if (!a) {
    return;
  }
  const n = document.createElement("iframe");
  n.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(n);
  const r = n.contentDocument;
  const o = [...document.querySelectorAll('link[rel="stylesheet"], style')].map(m => m.outerHTML).join("");
  r.open();
  r.write(`<!doctype html><html><head><meta charset="utf-8"><title>Report card</title>${o}<style>@page{size:A4;margin:10mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#fff;margin:0}.card-page{break-after:page;box-shadow:none}.card-page:last-child{break-after:auto}.print-area{display:block!important}.print\\:hidden{display:none!important}</style></head><body>${a.outerHTML}</body></html>`);
  r.close();
  setTimeout(() => {
    n.contentWindow.focus();
    n.contentWindow.print();
    setTimeout(() => n.remove(), 1500);
  }, 400);
};

export const Hk = "@media print { * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } body * { visibility: hidden !important; } .print-area, .print-area * { visibility: visible !important; } .print-area { position: absolute; left: 0; top: 0; width: 100%; padding: 12px; } .card-page { break-after: page; } }";

export const W0 = (a, n) => a ? `${a}${n ? ` / ${n}` : ""}` : "-";

export const AdminDashboardAcademicResultsPage = () => {
  const [a, n] = React.useState("class");
  const [opt, o] = React.useState(null);
  React.useEffect(() => {
    axios.get(`${API_BASE_URL}/api/exam/options`, {
      headers: authHeaders()
    }).then(c => o(c.data)).catch(c => toast.error(apiMessage(c, "Could not load filters")));
  }, []);
  return <Hr title="Results and ranking" help="Positions use each student's average over the exams of the chosen type. Students with the same average share a position." actions={a === "class" && <button type="button" onClick={() => Uk(document.querySelector(".print-area"))} className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold inline-flex items-center gap-2 hover:bg-slate-50"><span className="material-symbols-outlined text-base">print</span>Print</button>}><style>{Hk}</style><div className="flex gap-2 print:hidden">{[["class", "Class and sub-class"], ["student", "By student"]].map(([c, m]) => <button type="button" onClick={() => n(c)} className={`px-4 py-1.5 text-sm font-medium rounded-full border ${a === c ? "bg-primary/10 border-primary text-primary" : "border-slate-200 text-slate-600"}`} key={c}>{m}</button>)}</div>{opt ? a === "class" ? <Yk opt={opt} /> : <Fk opt={opt} /> : <p className="text-sm text-slate-500">Loading...</p>}</Hr>;
};
