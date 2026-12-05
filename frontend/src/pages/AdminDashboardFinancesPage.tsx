// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { API_BASE_URL, Te, apiMessage, authHeaders, usePermissions, xe, ye } from "./AdminDashboardLayout";
import { Rt, js } from "./SystemAdminDashboardSchoolsPage";
import { VeComponent } from "./LandingPage";
import { A2Component } from "../components/A2Component";

export const Wt = a => `TSh ${Math.round(a * 100) / 100 === Math.round(a) ? Math.round(a).toLocaleString("en-US") : a.toLocaleString("en-US", {
  minimumFractionDigits: 2
})}`;

export const $0 = {
  MOBILE_MONEY: "Mobile money",
  BANK: "Bank",
  CASH: "Cash"
};

export const r2 = {
  PAID: ["Paid", "bg-green-100 text-green-700"],
  PARTIAL: ["Part paid", "bg-amber-100 text-amber-700"],
  UNPAID: ["Not paid", "bg-slate-100 text-slate-600"],
  NO_FEES: ["No fees", "bg-slate-100 text-slate-500"]
};

export const Db = (a, n) => {
  const [r, o] = n && a !== "PAID" ? ["Overdue", "bg-red-100 text-red-700"] : r2[a] || [a, "bg-slate-100 text-slate-600"];
  return <span className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${o}`}>{r}</span>;
};

export const i2 = a => a ? new Date(a + "T00:00:00Z").toLocaleDateString("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC"
}) : "";

export const z0 = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);

export const O2Component = () => {
  const a = usePermissions();
  const n = new Date().getFullYear();
  const [value, o] = React.useState(n);
  const [c, m] = React.useState(null);
  const [h, x] = React.useState("");
  const [p, g] = React.useState("");
  const [y, b] = React.useState("");
  const [j, C] = React.useState("");
  const [studentId, w] = React.useState(null);
  const onChanged = React.useCallback(async () => {
    try {
      const le = await axios.get(`${API_BASE_URL}/api/finance/students`, {
        headers: authHeaders(),
        params: {
          year: value
        }
      });
      m(le.data);
      x("");
    } catch (le) {
      m(null);
      x(le?.response?.status === 403 ? "The Finance module is not enabled for your school." : apiMessage(le, "Could not load student fees"));
    }
  }, [value]);
  React.useEffect(() => {
    onChanged();
  }, [onChanged]);
  const T = React.useMemo(() => {
    const le = new Map();
    (c?.students || []).forEach(U => le.set(U.class_id, U.class_label));
    return [...le.entries()];
  }, [c]);
  const k = React.useMemo(() => {
    const le = p.trim().toLowerCase();
    return (c?.students || []).filter(U => (!y || U.class_id === y) && (!j || (j === "OVERDUE" ? U.overdue && U.balance > 0 : U.status === j)) && (!le || U.name.toLowerCase().includes(le) || (U.admission_no || "").toLowerCase().includes(le)));
  }, [c, p, y, j]);
  const O = js(k, [p, y, j, value]);
  if (h) {
    return <p className="rounded-lg border border-amber-200 bg-amber-50 text-amber-800 px-4 py-3 text-sm">{h}</p>;
  }
  if (!c) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }
  const B = k.reduce((le, U) => le + U.total, 0);
  const S = k.reduce((le, U) => le + U.paid, 0);
  const M = {
    expected: B,
    collected: S,
    outstanding: Math.max(0, B - S),
    with_balance: k.filter(le => le.balance > 0).length
  };
  const V = M.expected ? Math.round(M.collected / M.expected * 100) : 0;
  const ee = !!(p.trim() || y || j);
  return <div className="space-y-6"><div className="flex flex-wrap items-end gap-3"><div><label className={Te}>Academic year</label><VeComponent className={`${xe} min-w-[120px]`} value={value} onChange={le => o(Number(le.target.value))}>{[n + 1, n, n - 1, n - 2].map(le => <option value={le} key={le}>{le}</option>)}</VeComponent></div></div>{c.structure_missing ? <div className={`${ye} p-10 text-center space-y-2`}><p className="font-semibold text-slate-800">{"There is no fee structure for "}{value}</p><p className="text-sm text-slate-500">Student fees come from the fee structure of the year. Set it up first, then payments can be recorded.</p></div> : <><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">{[["Total fees expected", Wt(M.expected), "account_balance", "bg-primary/10 text-primary", `${k.length} student${k.length === 1 ? "" : "s"}${ee ? " (filtered)" : ""}`], ["Collected", Wt(M.collected), "payments", "bg-emerald-100 text-emerald-600", `${V}% collected`], ["Outstanding", Wt(M.outstanding), "pending_actions", "bg-rose-100 text-rose-600", "Expected - collected"], ["Students with a balance", String(M.with_balance), "groups", "bg-amber-100 text-amber-600", `of ${k.length} students`]].map(([le, U, X, P, A]) => <div className={`${ye} p-5`} key={le}><div className="flex justify-between items-start"><p className="text-sm text-slate-500 font-medium">{le}</p><span className={`p-2 rounded-lg ${P}`}><span className="material-symbols-outlined text-xl">{X}</span></span></div><p className="text-2xl font-bold text-slate-900 mt-2">{U}</p>{A && <p className="text-xs text-slate-500 mt-1">{A}</p>}</div>)}</div><div className={`${ye} p-4 grid grid-cols-1 md:grid-cols-4 gap-3`}><input className={`${xe} md:col-span-2`} placeholder="Search student name or admission number..." value={p} onChange={le => g(le.target.value)} /><VeComponent className={xe} value={y} onChange={le => b(le.target.value)}><option value="">All classes</option>{T.map(([le, U]) => <option value={le} key={le}>{U}</option>)}</VeComponent><VeComponent className={xe} value={j} onChange={le => C(le.target.value)}><option value="">All statuses</option><option value="UNPAID">Not paid</option><option value="PARTIAL">Part paid</option><option value="PAID">Paid</option><option value="OVERDUE">Overdue</option></VeComponent></div><div className={`${ye} overflow-x-auto`}><table className="w-full text-left"><thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider"><tr><th className="px-5 py-3">Student</th><th className="px-5 py-3">Class</th><th className="px-5 py-3 text-right">Total</th><th className="px-5 py-3 text-right">Paid</th><th className="px-5 py-3 text-right">Balance</th><th className="px-5 py-3">Status</th><th className="px-5 py-3" /></tr></thead><tbody className="divide-y divide-slate-100">{!O.slice.length && <tr><td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">No students found.</td></tr>}{O.slice.map(le => <tr className="hover:bg-slate-50 cursor-pointer" onClick={() => w(le.student_id)} key={le.student_id}><td className="px-5 py-3"><p className="text-sm font-semibold text-slate-900">{le.name}</p><p className="text-xs text-slate-400">{le.admission_no}</p></td><td className="px-5 py-3 text-sm">{le.class_label}{le.residence === "BOARDING" && <span className="ml-2 text-[10px] font-semibold uppercase rounded-full bg-amber-50 text-amber-700 px-2 py-0.5">Boarding</span>}</td><td className="px-5 py-3 text-sm text-right">{Wt(le.total)}</td><td className="px-5 py-3 text-sm text-right text-emerald-700">{Wt(le.paid)}</td><td className="px-5 py-3 text-sm text-right font-semibold">{Wt(le.balance)}</td><td className="px-5 py-3">{Db(le.status, le.overdue)}</td><td className="px-5 py-3 text-right"><button type="button" className="text-sm font-semibold text-primary whitespace-nowrap" onClick={U => {
                  U.stopPropagation();
                  w(le.student_id);
                }}>{le.balance > 0 && a.can.edit_finance ? "Record payment" : "Statement"}</button></td></tr>)}</tbody></table></div><Rt page={O.page} pageSize={O.pageSize} total={O.total} onPage={O.setPage} onPageSize={O.setPageSize} noun="students" /></>}{studentId && <C2Component studentId={studentId} year={value} onClose={() => w(null)} onChanged={onChanged} />}</div>;
};

export const C2Component = ({
  studentId,
  year,
  onClose,
  onChanged
}) => {
  const [c, m] = React.useState(null);
  const [h, x] = React.useState("");
  const {
    can
  } = usePermissions();
  const [value, y] = React.useState("");
  const [b, j] = React.useState("");
  const [C, N] = React.useState("");
  const [w, _] = React.useState("");
  const [T, k] = React.useState("");
  const [O, B] = React.useState(z0());
  const [S, M] = React.useState(false);
  const V = React.useCallback(async () => {
    try {
      const R = await axios.get(`${API_BASE_URL}/api/finance/students/${studentId}`, {
        headers: authHeaders(),
        params: {
          year
        }
      });
      m(R.data);
      const $ = R.data.charges?.find(q => q.balance > 0);
      y("");
      j($ ? String($.balance) : "");
      N(q => R.data.payment_info.accepted_methods.includes(q) ? q : R.data.payment_info.accepted_methods[0] || "");
      x("");
    } catch (R) {
      x(apiMessage(R, "Could not load the statement"));
    }
  }, [studentId, year]);
  React.useEffect(() => {
    V();
  }, [V]);
  const ee = React.useMemo(() => c ? C === "BANK" ? c.payment_info.bank_accounts.map(R => ({
    v: R.bank,
    label: `${R.bank} · ${R.account_no}${R.purpose ? ` (${R.purpose})` : ""}`
  })) : c.payment_info.mobile_money_accounts.map(R => ({
    v: R.operator,
    label: `${R.operator} · ${R.number}`
  })) : [], [c, C]);
  React.useEffect(() => {
    _(ee[0]?.v || "");
  }, [ee]);
  const le = async () => {
    if (c) {
      M(true);
      try {
        const R = await axios.post(`${API_BASE_URL}/api/finance/payments`, {
          student_id: studentId,
          year,
          amount_paid: b.replace(/,/g, ""),
          payment_method: C,
          channel: w,
          reference_no: T,
          payment_date: O,
          applies_to: value || undefined
        }, {
          headers: authHeaders()
        });
        toast.success("Payment recorded");
        k("");
        await Promise.all([V(), onChanged()]);
        const $ = R.data.feePayment;
        if (window.confirm("Payment recorded. Open the receipt?")) {
          U({
            id: $.id,
            amount: Number($.amount_paid),
            method: $.payment_method,
            channel: $.channel,
            reference_no: $.reference_no,
            date: $.payment_date
          }, Number(R.data.account.total_amount), Number(R.data.account.paid_amount), Number(R.data.account.balance));
        }
      } catch (R) {
        toast.error(apiMessage(R, "Could not record the payment"));
      } finally {
        M(false);
      }
    }
  };
  const U = async (R, $, q, Q) => {
    if (c) {
      try {
        const {
          openReceiptPdf
        } = await import("../pdf/ReceiptPdf");
        await openReceiptPdf({
          school: c.school,
          student: c.student,
          class_label: c.class?.label || "",
          year,
          payment: R,
          total: $ ?? c.totals?.total ?? 0,
          paid: q ?? c.totals?.paid ?? 0,
          balance: Q ?? c.totals?.balance ?? 0
        });
      } catch {
        toast.error("Could not build the receipt");
      }
    }
  };
  const X = async R => {
    if (window.confirm(`Delete this payment of ${Wt(R.amount)}? The money goes back to the balance.`)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/finance/payments/${R.id}`, {
          headers: authHeaders()
        });
        toast.success("Payment deleted");
        await Promise.all([V(), onChanged()]);
      } catch ($) {
        toast.error(apiMessage($, "Could not delete"));
      }
    }
  };
  const P = async R => {
    if (!c?.options) {
      return;
    }
    const $ = c.options.map(q => q.id === R.id && q.kind === R.kind ? {
      ...q,
      taken: !q.taken
    } : q);
    try {
      await axios.put(`${API_BASE_URL}/api/finance/students/${studentId}/items`, {
        year,
        other_fee_ids: $.filter(q => q.kind === "other" && q.taken).map(q => q.id),
        boarding_fee_ids: $.filter(q => q.kind === "boarding" && q.taken).map(q => q.id)
      }, {
        headers: authHeaders()
      });
      await Promise.all([V(), onChanged()]);
    } catch (q) {
      toast.error(apiMessage(q, "Could not change the fees"));
    }
  };
  const A = c?.totals?.balance ?? 0;
  const z = !!c && !c.payment_info.accepted_methods.length;
  return <div className="fixed inset-0 z-50 flex justify-end"><div className="absolute inset-0 bg-slate-900/50" onClick={onClose} /><aside className="relative w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl"><div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between"><div><h3 className="text-lg font-bold text-slate-900">{c?.student.name || "Student"}</h3><p className="text-sm text-slate-500">{c?.student.admission_no}{c?.class ? ` · ${c.class.label}` : ""}{c?.student.residence === "BOARDING" ? " · Boarding" : ""}{" · "}{year}</p></div><button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded-full hover:bg-slate-100"><span className="material-symbols-outlined">close</span></button></div><div className="p-6 space-y-6">{h && <p className="text-sm text-red-600">{h}</p>}{!c && !h && <p className="text-sm text-slate-500">Loading...</p>}{c?.problem && <p className="rounded-lg border border-amber-200 bg-amber-50 text-amber-800 px-4 py-3 text-sm">{c.message}</p>}{c?.totals && <><div className="grid grid-cols-3 gap-3">{[["Total", c.totals.total], ["Paid", c.totals.paid], ["Balance", c.totals.balance]].map(([R, $]) => <div className="rounded-lg bg-slate-50 p-3 text-center" key={R}><p className="text-xs text-slate-500 uppercase font-semibold">{R}</p><p className="text-base font-bold text-slate-900">{Wt($)}</p></div>)}</div>{A > 0 && can.edit_finance && <section className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3"><h4 className="font-bold text-slate-900">Record a payment</h4>{z ? <p className="text-sm text-amber-700">{"No payment method is set. "}<Link className="font-semibold underline" to="/admin-dashboard/settings">Set one in Settings</Link>.</p> : <><div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label className={Te}>Amount (TSh)</label><input className={xe} inputMode="decimal" value={b} onChange={R => j(R.target.value)} /><div className="flex gap-3 mt-1 text-xs"><button type="button" className="text-primary font-semibold" onClick={() => j(String(A))}>Full balance</button>{c.charges?.find(R => R.balance > 0) && <button type="button" className="text-primary font-semibold" onClick={() => j(String(c.charges.find(R => R.balance > 0).balance))}>Next due</button>}</div>{!c.allow_partial_payments && <p className="text-xs text-amber-700 mt-1">The school takes the full balance only.</p>}</div><div className="sm:col-span-2"><label className={Te}>Payment is for</label><VeComponent className={xe} value={value} onChange={R => {
                    const $ = R.target.value;
                    y($);
                    const q = c.charges?.find(Q => Q.key === $);
                    if (q) {
                      j(String(q.balance));
                    }
                  }}><option value="">Next due (applied in order)</option>{c.charges?.filter(R => R.balance > 0).map(R => <option value={R.key} key={R.key}>{R.name}{" · "}{Wt(R.balance)}{" left"}</option>)}</VeComponent></div><div><label className={Te}>Date</label><input className={xe} type="date" max={z0()} value={O} onChange={R => B(R.target.value)} /></div><div><label className={Te}>Paid by</label><VeComponent className={xe} value={C} onChange={R => N(R.target.value)}>{c.payment_info.accepted_methods.map(R => <option value={R} key={R}>{$0[R] || R}</option>)}</VeComponent></div><div><label className={Te}>{C === "BANK" ? "Bank account paid into" : "Mobile money operator"}</label><VeComponent className={xe} value={w} onChange={R => _(R.target.value)}>{ee.map(R => <option value={R.v} key={R.label}>{R.label}</option>)}</VeComponent></div><div className="sm:col-span-2"><label className={Te}>Reference number (transaction ID / bank slip no.)</label><input className={xe} value={T} onChange={R => k(R.target.value)} /></div></div><div className="flex justify-end"><button type="button" disabled={S || !b || !T.trim()} onClick={le} className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50">{S ? "Saving..." : "Record payment"}</button></div></>}</section>}<section><h4 className="font-bold text-slate-900 mb-2">{"What "}{c.student.name.split(" ")[0]}{" owes"}</h4><div className="border border-slate-200 rounded-lg overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500 uppercase"><tr><th className="px-3 py-2">Item</th><th className="px-3 py-2">Due</th><th className="px-3 py-2 text-right">Amount</th><th className="px-3 py-2 text-right">Paid</th><th className="px-3 py-2" /></tr></thead><tbody className="divide-y divide-slate-100">{c.charges?.map(R => <tr key={R.key}><td className="px-3 py-2">{R.name}</td><td className="px-3 py-2 text-slate-500 whitespace-nowrap">{i2(R.due_date)}</td><td className="px-3 py-2 text-right whitespace-nowrap">{Wt(R.amount)}</td><td className="px-3 py-2 text-right whitespace-nowrap">{Wt(R.paid)}</td><td className="px-3 py-2">{Db(R.status, R.overdue)}</td></tr>)}</tbody></table></div><p className="text-xs text-slate-500 mt-1">Payments are applied in this order.</p></section>{!!c.options?.length && <section><h4 className="font-bold text-slate-900 mb-2">Optional fees this student takes</h4><div className="space-y-2">{c.options.map(R => <label className="flex items-center gap-3 text-sm cursor-pointer" key={R.kind + R.id}><input type="checkbox" checked={R.taken} disabled={!can.edit_finance} onChange={() => P(R)} /><span className="flex-1">{R.name}</span><span className="text-slate-500">{Wt(R.amount)}</span></label>)}</div></section>}<section><h4 className="font-bold text-slate-900 mb-2">Payments received</h4>{c.payments?.length ? <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">{c.payments.map(R => <li className="px-3 py-2.5 flex items-center gap-3 text-sm" key={R.id}><div className="flex-1"><p className="font-semibold text-slate-900">{Wt(R.amount)}</p><p className="text-xs text-slate-500">{new Date(R.date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric"
                    })}{" · "}{$0[R.method] || R.method}{R.channel ? ` · ${R.channel}` : ""}{R.reference_no ? ` · ${R.reference_no}` : ""}{R.applies_to && c.charges?.find($ => $.key === R.applies_to) ? ` · for ${c.charges.find($ => $.key === R.applies_to).name}` : ""}</p></div><button type="button" className="text-xs font-semibold text-primary" onClick={() => U(R)}>Receipt</button>{can.edit_finance && <button type="button" className="text-slate-400 hover:text-red-600" aria-label="Delete payment" onClick={() => X(R)}><span className="material-symbols-outlined text-lg">delete</span></button>}</li>)}</ul> : <p className="text-sm text-slate-500">No payments yet.</p>}</section></>}</div></aside></div>;
};

export const d2 = [["structure", "Fee structure"], ["students", "Student fees"]];

export const AdminDashboardFinancesPage = () => {
  const [a, n] = useSearchParams();
  const r = a.get("tab") === "students" ? "students" : "structure";
  return <div className="flex-1 overflow-y-auto"><div className="mx-auto w-full px-4 md:px-10 pt-8 pb-10"><div className="flex items-center justify-between flex-wrap gap-3 mb-6"><div><h1 className="text-slate-900 text-3xl font-bold tracking-tight">Finances</h1><p className="text-slate-500 text-base">Fee structure of the academic year, and what each student has paid.</p></div><div className="flex gap-2">{d2.map(([o, c]) => <button type="button" onClick={() => n(o === "structure" ? {} : {
            tab: o
          })} className={`px-4 py-1.5 text-sm font-medium rounded-full border ${r === o ? "bg-primary/10 border-primary text-primary" : "border-slate-200 text-slate-600"}`} key={o}>{c}</button>)}</div></div>{r === "structure" ? <A2Component /> : <O2Component />}</div></div>;
};
