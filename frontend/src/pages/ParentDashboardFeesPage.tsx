// @ts-nocheck
import { useSearchParams } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { As, Lb, Mb, Ur, fn, gs, ol, tc, xn } from "./ParentDashboardHomePage";
import { VeComponent } from "./LandingPage";

export const b2 = {
  MOBILE_MONEY: "Mobile money",
  BANK: "Bank",
  CASH: "Cash"
};

export function ParentDashboardFeesPage() {
  const {
    data,
    error
  } = tc();
  const [r, o] = useSearchParams();
  const [c, m] = React.useState(new Date().getFullYear());
  const [h, x] = React.useState(null);
  const [p, g] = React.useState("");
  const value = r.get("child") || data?.children[0]?.id || "";
  React.useEffect(() => {
    if (value) {
      x(null);
      g("");
      axios.get(`${xn}/api/parent/portal/children/${value}/fees`, {
        headers: fn(),
        params: {
          year: c
        }
      }).then(C => x(C.data)).catch(C => g(Ur(C, "Could not load the fees")));
    }
  }, [value, c]);
  const b = async C => {
    if (!h?.totals) {
      return;
    }
    const {
      openReceiptPdf
    } = await import("../pdf/ReceiptPdf");
    await openReceiptPdf({
      school: h.school,
      student: h.student,
      class_label: h.class?.label || "",
      year: c,
      payment: C,
      total: h.totals.total,
      paid: h.totals.paid,
      balance: h.totals.balance
    });
  };
  if (error) {
    return <div className="p-8 text-sm text-red-600">{error}</div>;
  }
  if (!data) {
    return <div className="p-8 text-sm text-slate-500">Loading...</div>;
  }
  if (!data.children.length) {
    return <div className="p-8"><As text="No children are linked to your account yet." /></div>;
  }
  const j = [c + 1, c, c - 1, c - 2].filter((C, N, w) => w.indexOf(C) === N);
  return <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6"><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-2xl font-bold text-slate-900 dark:text-white">School fees</h2><VeComponent className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm w-32" value={String(c)} onChange={C => m(Number(C.target.value))}>{j.map(C => <option value={C} key={C}>{C}</option>)}</VeComponent></div><Mb value={value} onChange={C => o({
      child: C
    })}>{data.children}</Mb>{p ? <div className="text-sm text-red-600">{p}</div> : h ? h.problem ? <As text={h.problem === "NO_CLASS" ? `${h.student.name} is not in a class for ${c}.` : `The school has not published the ${c} fees yet.`} /> : <><div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{[["Total", h.totals.total, ""], ["Paid", h.totals.paid, "text-green-600"], ["Balance", h.totals.balance, h.totals.balance > 0 ? "text-red-600" : "text-green-600"]].map(([C, N, w]) => <div className={`${gs} p-5`} key={C}><p className="text-xs uppercase tracking-wider text-slate-500">{C}</p><p className={`text-2xl font-bold mt-1 ${w}`}>{ol(N)}</p></div>)}</div><div className={`${gs} overflow-x-auto`}><table className="w-full text-sm"><thead><tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-100 dark:border-slate-800"><th className="p-3">Item</th><th className="p-3">Due</th><th className="p-3 text-right">Amount</th><th className="p-3 text-right">Paid</th><th className="p-3 text-right">Balance</th><th className="p-3" /></tr></thead><tbody>{h.charges.map(C => <tr className="border-t border-slate-100 dark:border-slate-800" key={C.key}><td className="p-3 font-medium">{C.name}</td><td className="p-3 text-slate-500">{C.due_date || "—"}</td><td className="p-3 text-right">{ol(C.amount)}</td><td className="p-3 text-right text-green-600">{ol(C.paid)}</td><td className="p-3 text-right">{ol(C.balance)}</td><td className="p-3 text-right"><Lb status={C.status} overdue={C.overdue} /></td></tr>)}</tbody></table></div><section><h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Payments received</h3>{h.payments.length === 0 ? <As text="No payments recorded yet." /> : <div className={`${gs} divide-y divide-slate-100 dark:divide-slate-800`}>{h.payments.map(C => <div className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm" key={C.id}><div><p className="font-semibold">{ol(C.amount)}</p><p className="text-xs text-slate-500">{String(C.date).slice(0, 10)}{" · "}{b2[C.method] || C.method}{C.reference_no ? ` · Ref ${C.reference_no}` : ""}</p></div><button onClick={() => b(C)} className="text-primary text-sm font-medium hover:underline">Receipt</button></div>)}</div>}</section>{(h.payment_info.mobile_money_accounts.length > 0 || h.payment_info.bank_accounts.length > 0) && <section><h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">How to pay</h3><div className={`${gs} p-4 text-sm space-y-2`}>{h.payment_info.mobile_money_accounts.map((C, N) => <p key={N}><b>{C.operator}</b>{" · "}{C.number}{" · "}{C.account_name}</p>)}{h.payment_info.bank_accounts.map((C, N) => <p key={N}><b>{C.bank}</b>{" · "}{C.account_no}{" · "}{C.account_name}</p>)}<p className="text-xs text-slate-500">{"Use "}{h.student.name}{h.student.admission_no ? ` (Adm. ${h.student.admission_no})` : ""}{" as the reference. The school office records your payment."}</p></div></section>}</> : <div className="text-sm text-slate-500">Loading...</div>}</div>;
}
