// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { API_BASE_URL, Te, apiMessage, authHeaders, usePermissions, xe, ye } from "../pages/AdminDashboardLayout";
import { VeComponent } from "../pages/LandingPage";

export const WS = ["FIRST", "SECOND", "THIRD", "FOURTH", "FIFTH", "SIXTH"];

export const bo = a => `${WS[a - 1] || `TERM ${a}`} TERM`;

export const Bs = a => `${a.toLocaleString("en-US")}/=`;

export const e2 = a => a ? new Date(a + "T00:00:00Z").toLocaleDateString("en-GB", {
  month: "long",
  timeZone: "UTC"
}) : "";

export const rm = a => Number(String(a ?? "").replace(/[,\s]/g, "")) || 0;

export const pr = a => a.reduce((n, r) => n + rm(r), 0);

export const kt = "px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap border border-slate-200 bg-slate-50";

export const st = "px-4 py-2.5 text-sm whitespace-nowrap border border-slate-200";

export const zu = `${xe} !py-1.5 !px-2 text-right min-w-[96px]`;

export const gr = "px-5 py-3 bg-slate-100 text-center text-sm font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200";

export const t2 = (a, n) => ({
  installments: Array.from({
    length: n
  }, (r, o) => ({
    label: `Instalment ${o + 1}`,
    due_date: null,
    term: 1
  })),
  school_fees: Object.fromEntries(a.map(r => [r.id, Array(n).fill("")])),
  other_fees: [],
  boarding_fees: [],
  notes: ""
});

export const L0 = (a, n) => ({
  installments: a.installments.map(r => ({
    ...r
  })),
  school_fees: Object.fromEntries(n.map(r => [r.id, a.installments.map((o, c) => String(a.school_fees[r.id]?.[c] ?? ""))])),
  other_fees: a.other_fees.map(r => ({
    id: r.id,
    name: r.name,
    optional: r.optional,
    amounts: Object.fromEntries(Object.entries(r.amounts).map(([o, c]) => [o, String(c)]))
  })),
  boarding_fees: (a.boarding_fees || []).map(r => ({
    id: r.id,
    name: r.name,
    optional: !!r.optional,
    amounts: Object.fromEntries(Object.entries(r.amounts).map(([o, c]) => [o, String(c)]))
  })),
  notes: a.notes || ""
});

export const s2 = (a, n) => {
  const r = [];
  let o = "";
  a.forEach(c => {
    const m = c.level + "|" + JSON.stringify(n[c.id] || []);
    const h = r[r.length - 1];
    if (h && m === o) {
      h.ids.push(c.id);
      const x = c.label.split(" ").slice(-1)[0];
      h.label = `${h.label.split(" – ")[0]} – ${x}`;
    } else {
      r.push({
        label: c.label,
        ids: [c.id]
      });
    }
    o = m;
  });
  return r;
};

export const A2Component = () => {
  const a = usePermissions().can.edit_finance;
  const n = new Date().getFullYear();
  const [value, o] = React.useState(n);
  const [c, m] = React.useState(null);
  const [h, x] = React.useState("");
  const [p, g] = React.useState(null);
  const [y, b] = React.useState(false);
  const j = React.useCallback(async D => {
    try {
      const L = await axios.get(`${API_BASE_URL}/api/finance/structure`, {
        headers: authHeaders(),
        params: {
          year: D
        }
      });
      m(L.data);
      x("");
    } catch (L) {
      m(null);
      x(L?.response?.status === 403 ? "The Finance module is not enabled for your school." : apiMessage(L, "Could not load the fee structure"));
    }
  }, []);
  React.useEffect(() => {
    g(null);
    j(value);
  }, [value, j]);
  const C = React.useMemo(() => [...new Set([n - 1, n, n + 1, value, ...(c?.years_with_structure || [])])].sort((L, Y) => Y - L), [c, n, value]);
  const N = c?.classes || [];
  const w = c?.levels || [];
  const _ = c?.terms_per_year || 2;
  const T = c?.installments_setting || 0;
  const k = c?.structure || null;
  const O = (c?.residence_types || ["DAY"]).includes("BOARDING");
  const B = () => c && g(k ? L0(k, N) : t2(N, T || 1));
  const S = async () => {
    if (c) {
      try {
        const D = await axios.get(`${API_BASE_URL}/api/finance/structure`, {
          headers: authHeaders(),
          params: {
            year: value - 1
          }
        });
        if (!D.data.structure) {
          return toast.info(`There is no fee structure for ${value - 1} to copy`);
        }
        const L = L0(D.data.structure, N);
        L.installments = L.installments.map(Y => ({
          ...Y,
          due_date: Y.due_date ? `${value}${Y.due_date.slice(4)}` : null
        }));
        g(L);
        toast.info(`Copied from ${value - 1}. Check the amounts, then save.`);
      } catch (D) {
        toast.error(apiMessage(D, "Could not copy"));
      }
    }
  };
  const M = async () => {
    if (p) {
      b(true);
      try {
        const D = Y => Object.fromEntries(Object.entries(Y).map(([Z, ue]) => [Z, rm(ue)]));
        const L = {
          year: value,
          installments: p.installments,
          school_fees: Object.fromEntries(Object.entries(p.school_fees).map(([Y, Z]) => [Y, Z.map(rm)])),
          other_fees: p.other_fees.filter(Y => Y.name.trim()).map(Y => ({
            ...Y,
            amounts: D(Y.amounts)
          })),
          boarding_fees: p.boarding_fees.filter(Y => Y.name.trim()).map(Y => ({
            ...Y,
            amounts: D(Y.amounts)
          })),
          notes: p.notes
        };
        await axios.put(`${API_BASE_URL}/api/finance/structure`, L, {
          headers: authHeaders()
        });
        toast.success(`Fee structure for ${value} saved`);
        g(null);
        await j(value);
      } catch (D) {
        toast.error(D?.response?.data?.message || (D?.response ? `Could not save (server error ${D.response.status}). Run the migrations and restart the backend.` : "Could not reach the server"));
      } finally {
        b(false);
      }
    }
  };
  const V = async () => {
    if (window.confirm(`Remove the ${value} fee structure?`)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/finance/structure`, {
          headers: authHeaders(),
          params: {
            year: value
          }
        });
        toast.success("Fee structure removed");
        await j(value);
      } catch (D) {
        toast.error(apiMessage(D, "Could not remove"));
      }
    }
  };
  const ee = D => g(L => L && {
    ...L,
    ...D
  });
  const le = (D, L) => g(Y => Y && {
    ...Y,
    installments: Y.installments.map((Z, ue) => ue === D ? {
      ...Z,
      ...L
    } : Z)
  });
  const U = (D, L, Y) => g(Z => Z && {
    ...Z,
    school_fees: {
      ...Z.school_fees,
      [D]: Z.school_fees[D].map((ue, pe) => pe === L ? Y : ue)
    }
  });
  const X = D => g(L => L && {
    ...L,
    school_fees: {
      ...L.school_fees,
      [D]: L.school_fees[D].map(() => L.school_fees[D][0])
    }
  });
  const P = (D, L) => g(Y => Y && {
    ...Y,
    other_fees: Y.other_fees.map((Z, ue) => ue === D ? {
      ...Z,
      ...L
    } : Z)
  });
  const A = (D, L, Y) => g(Z => Z && {
    ...Z,
    other_fees: Z.other_fees.map((ue, pe) => pe === D ? {
      ...ue,
      amounts: {
        ...ue.amounts,
        [L]: Y
      }
    } : ue)
  });
  const z = (D, L) => g(Y => Y && {
    ...Y,
    boarding_fees: Y.boarding_fees.map((Z, ue) => ue === D ? {
      ...Z,
      ...L
    } : Z)
  });
  const R = (D, L, Y) => g(Z => Z && {
    ...Z,
    boarding_fees: Z.boarding_fees.map((ue, pe) => pe === D ? {
      ...ue,
      amounts: {
        ...ue.amounts,
        [L]: Y
      }
    } : ue)
  });
  if (h) {
    return <p className="rounded-lg border border-amber-200 bg-amber-50 text-amber-800 px-4 py-3 text-sm">{h}</p>;
  }
  if (!c) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }
  const $ = <div className="flex flex-wrap items-end justify-between gap-3"><div className="flex items-end gap-3"><div><label className={Te}>Academic year</label><VeComponent className={`${xe} min-w-[120px]`} value={value} onChange={D => o(Number(D.target.value))}>{C.map(D => <option value={D} key={D}>{D}</option>)}</VeComponent></div><p className="text-sm text-slate-500 pb-2.5">{T ? `${T} instalment${T > 1 ? "s" : ""} (set in Settings)` : <>{"Number of instalments not set. "}<Link className="text-primary font-semibold" to="/admin-dashboard/settings">Set it in Settings</Link></>}</p></div>{!p && a && <div className="flex gap-2">{k && <button type="button" onClick={V} className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-red-600 hover:bg-red-50">Remove</button>}<button type="button" onClick={B} disabled={!N.length || !k && !T} className="px-4 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"><span className="material-symbols-outlined text-base">{k ? "edit" : "add"}</span>{k ? "Edit fee structure" : `Set up ${value} fees`}</button></div>}</div>;
  if (!N.length) {
    return <div className="space-y-6">{$}<p className={`${ye} p-8 text-center text-sm text-slate-500`}>The school has no classes yet. Add classes first.</p></div>;
  }
  if (p) {
    const D = Array.from({
      length: _
    }, (L, Y) => Y + 1);
    return <div className="space-y-6">{$}<section className={`${ye} overflow-hidden`}><h3 className={gr}>School fees structure (other fees, by school level)</h3><div className="px-5 py-3 flex flex-wrap items-center gap-2 border-b border-slate-100"><span className="text-xs text-slate-500">Quick add:</span>{["Admission fee", "School uniform", "Sports uniform", "School diary", "Report book", "Sweater", "Transport"].map(L => {
            const Y = p.other_fees.some(Z => Z.name.toLowerCase() === L.toLowerCase());
            return <button type="button" disabled={Y} className="text-xs font-medium px-3 py-1 rounded-full border border-slate-200 hover:border-primary hover:text-primary disabled:opacity-40" onClick={() => ee({
              other_fees: [...p.other_fees, {
                id: `f${Date.now()}`,
                name: L,
                optional: L === "Transport",
                amounts: {}
              }]
            })} key={L}>{"+ "}{L}</button>;
          })}<button type="button" className="ml-auto text-sm font-semibold text-primary" onClick={() => ee({
            other_fees: [...p.other_fees, {
              id: `f${Date.now()}`,
              name: "",
              optional: false,
              amounts: {}
            }]
          })}>+ Add fee</button></div>{p.other_fees.length ? <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th className={kt}>Item</th><th className={kt}>Optional</th>{w.map(L => <th className={kt} key={L.key}>{L.label}</th>)}<th className={kt} /></tr></thead><tbody>{p.other_fees.map((L, Y) => <tr key={L.id}><td className="px-2 py-2 border border-slate-200"><input autoFocus={!L.name} className={`${xe} !py-1.5 !px-2 min-w-[220px]`} placeholder="e.g. Admission fee" value={L.name} onChange={Z => P(Y, {
                    name: Z.target.value
                  })} /></td><td className="px-4 border border-slate-200 text-center"><input type="checkbox" checked={L.optional} onChange={Z => P(Y, {
                    optional: Z.target.checked
                  })} /></td>{w.map(Z => <td className="px-2 py-2 border border-slate-200" key={Z.key}><input className={zu} inputMode="decimal" placeholder="-" value={L.amounts[Z.key] ?? ""} onChange={ue => A(Y, Z.key, ue.target.value)} /></td>)}<td className="px-3 border border-slate-200"><button type="button" className="text-slate-400 hover:text-red-600 align-middle" aria-label="Remove fee" onClick={() => ee({
                    other_fees: p.other_fees.filter((Z, ue) => ue !== Y)
                  })}><span className="material-symbols-outlined text-lg">delete</span></button></td></tr>)}<tr className="bg-slate-50 font-bold"><td className={st}>{"TOTAL "}<span className="font-normal text-xs text-slate-400">(optional fees not counted)</span></td><td className={st} />{w.map(L => <td className={`${st} text-right`} key={L.key}>{Bs(pr(p.other_fees.filter(Y => !Y.optional).map(Y => Y.amounts[L.key])))}</td>)}<td className={st} /></tr></tbody></table></div> : <p className="p-6 text-sm text-slate-500">No fees yet. Press "+ Add fee" or a quick-add button above.</p>}</section><section className={`${ye} overflow-hidden`}><h3 className={gr}>School fees payment (by instalment)</h3><p className="px-5 py-3 text-sm text-slate-500">Name each instalment, choose its term and due date, then set what every class pays in it.</p><div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th className={kt}>Class</th>{p.installments.map((L, Y) => <th className="px-2 py-2 align-top border border-slate-200 bg-slate-50 min-w-[140px]" key={Y}><input className={`${xe} !py-1.5 !px-2`} value={L.label} onChange={Z => le(Y, {
                    label: Z.target.value
                  })} placeholder="Name" /><VeComponent className={`${xe} !py-1.5 !px-2 mt-1`} value={L.term} onChange={Z => le(Y, {
                    term: Number(Z.target.value)
                  })}>{D.map(Z => <option value={Z} key={Z}>{bo(Z)}</option>)}</VeComponent><input className={`${xe} !py-1.5 !px-2 mt-1`} type="date" value={L.due_date || ""} onChange={Z => le(Y, {
                    due_date: Z.target.value || null
                  })} /></th>)}<th className={kt}>Total</th><th className={kt} /></tr></thead><tbody>{N.map(L => <tr key={L.id}><td className={`${st} font-semibold`}>{L.label}</td>{p.school_fees[L.id].map((Y, Z) => <td className="px-2 py-2 border border-slate-200" key={Z}><input className={zu} inputMode="decimal" value={Y} onChange={ue => U(L.id, Z, ue.target.value)} /></td>)}<td className={`${st} font-bold text-right`}>{Bs(pr(p.school_fees[L.id]))}</td><td className="px-2 border border-slate-200"><button type="button" className="text-xs font-semibold text-primary whitespace-nowrap" onClick={() => X(L.id)}>Same in all</button></td></tr>)}</tbody></table></div></section>{O && <section className={`${ye} overflow-hidden`}><h3 className={gr}>Boarding fees (per term, boarders only)</h3><div className="px-5 py-3 flex justify-end border-b border-slate-100"><button type="button" className="text-sm font-semibold text-primary" onClick={() => ee({
            boarding_fees: [...p.boarding_fees, {
              id: `b${Date.now()}`,
              name: "",
              optional: false,
              amounts: {}
            }]
          })}>+ Add boarding fee</button></div>{p.boarding_fees.length ? <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th className={kt}>Item</th><th className={kt}>Optional</th>{D.map(L => <th className={kt} key={L}>{bo(L)}</th>)}<th className={kt} /></tr></thead><tbody>{p.boarding_fees.map((L, Y) => <tr key={L.id}><td className="px-2 py-2 border border-slate-200"><input autoFocus={!L.name} className={`${xe} !py-1.5 !px-2 min-w-[220px]`} placeholder="e.g. Boarding fees" value={L.name} onChange={Z => z(Y, {
                    name: Z.target.value
                  })} /></td><td className="px-4 border border-slate-200 text-center"><input type="checkbox" checked={L.optional} onChange={Z => z(Y, {
                    optional: Z.target.checked
                  })} /></td>{D.map(Z => <td className="px-2 py-2 border border-slate-200" key={Z}><input className={zu} inputMode="decimal" placeholder="-" value={L.amounts[String(Z)] ?? ""} onChange={ue => R(Y, String(Z), ue.target.value)} /></td>)}<td className="px-3 border border-slate-200"><button type="button" className="text-slate-400 hover:text-red-600 align-middle" aria-label="Remove" onClick={() => ee({
                    boarding_fees: p.boarding_fees.filter((Z, ue) => ue !== Y)
                  })}><span className="material-symbols-outlined text-lg">delete</span></button></td></tr>)}<tr className="bg-slate-50 font-bold"><td className={st} colSpan={2}>{"TOTAL "}<span className="font-normal text-xs text-slate-400">(optional items not counted)</span></td>{D.map(L => <td className={`${st} text-right`} key={L}>{Bs(pr(p.boarding_fees.filter(Y => !Y.optional).map(Y => Y.amounts[String(L)])))}</td>)}<td className={st} /></tr></tbody></table></div> : <p className="p-6 text-sm text-slate-500">No boarding fees yet. Every boarding scholar pays the items below; tick "Optional" for things only some boarders take (for example Hostel attire and 2 pairs of track suits for new members).</p>}</section>}<section className={`${ye} p-5 space-y-2`}><label className={Te}>Note (shown under the structure)</label><textarea className={xe} rows={2} maxLength={500} placeholder="e.g. Transport fees for day scholars are charged according to the distance from school." value={p.notes} onChange={L => ee({
          notes: L.target.value
        })} /></section><div className="sticky bottom-0 -mx-4 md:-mx-10 px-4 md:px-10 py-3 bg-white/95 backdrop-blur border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 z-20"><p className="text-sm font-medium text-amber-700 inline-flex items-center gap-2"><span className="material-symbols-outlined text-base">info</span>Not saved yet. Press "Save fee structure" to keep it.</p><div className="flex gap-2"><button type="button" className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold hover:bg-slate-50" onClick={() => g(null)}>Cancel</button>{!k && <button type="button" className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold hover:bg-slate-50" onClick={S}>{"Copy from "}{value - 1}</button>}<button type="button" disabled={y} onClick={M} className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2"><span className="material-symbols-outlined text-base">save</span>{y ? "Saving..." : "Save fee structure"}</button></div></div></div>;
  }
  if (!k) {
    return <div className="space-y-6">{$}<div className={`${ye} p-10 text-center space-y-3`}><span className="material-symbols-outlined text-4xl text-slate-300">receipt_long</span><p className="font-semibold text-slate-800">{"No fee structure for "}{value}{" yet"}</p><p className="text-sm text-slate-500">{T ? `Set the other fees (admission, uniform, ...) per school level, then the school fees for each of the ${T} instalments.` : "First set the number of instalments in Settings > Financial Configuration."}</p>{!!T && <button type="button" onClick={S} className="text-sm font-semibold text-primary">{"Copy the "}{value - 1}{" structure"}</button>}</div></div>;
  }
  const q = c.payment_info;
  const Q = s2(N, k.school_fees);
  const he = (D, L) => k.school_fees[D[0]]?.[L] || 0;
  const ge = [...new Set(k.installments.map(D => D.term))].sort((D, L) => D - L);
  const H = Array.from({
    length: _
  }, (D, L) => L + 1);
  const te = D => pr(k.other_fees.filter(L => !L.optional).map(L => L.amounts[D]));
  const I = w.filter(D => N.some(L => L.level === D.key));
  return <div className="space-y-6">{$}<div className={`${ye} overflow-hidden`}><h2 className="px-5 py-4 text-center text-lg font-extrabold uppercase tracking-wide text-slate-900 border-b border-slate-200">{"School fees structure "}{value}</h2>{!!k.other_fees.length && <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th className={kt}>Item</th>{I.map(D => <th className={`${kt} text-right`} key={D.key}>{D.label}</th>)}</tr></thead><tbody>{k.other_fees.map(D => <tr key={D.id}><td className={st}>{D.name}{D.optional && <span className="ml-2 text-[10px] font-semibold uppercase rounded-full bg-slate-100 text-slate-500 px-2 py-0.5">Optional</span>}</td>{I.map(L => <td className={`${st} text-right`} key={L.key}>{D.amounts[L.key] ? Bs(D.amounts[L.key]) : "-"}</td>)}</tr>)}<tr className="bg-slate-50 font-bold"><td className={`${st} text-center`}>TOTAL</td>{I.map(D => <td className={`${st} text-right`} key={D.key}>{Bs(te(D.key))}</td>)}</tr></tbody></table></div>}<h3 className={`${gr} border-t`}>School fees payment</h3><div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th className={kt}>Instalments</th>{Q.map((D, L) => <th className={`${kt} text-right`} key={L}>{D.label}</th>)}</tr></thead><tbody>{ge.map(D => {
              const L = k.installments.map((Y, Z) => ({
                i: Y,
                k: Z
              })).filter(Y => Y.i.term === D);
              return <React.Fragment key={D}><tr><td colSpan={Q.length + 1} className="px-4 py-2 text-center text-xs font-bold uppercase tracking-wider bg-slate-100 border border-slate-200">{bo(D)}</td></tr>{L.map(({
                  i: Y,
                  k: Z
                }) => <tr key={Z}><td className={st}>{Y.label}{Y.due_date && <span className="text-slate-400">{" ("}{e2(Y.due_date)})</span>}</td>{Q.map((ue, pe) => <td className={`${st} text-right`} key={pe}>{Bs(he(ue.ids, Z))}</td>)}</tr>)}<tr className="bg-slate-50 font-bold"><td className={`${st} text-center`}>TOTAL</td>{Q.map((Y, Z) => <td className={`${st} text-right`} key={Z}>{Bs(L.reduce((ue, pe) => ue + he(Y.ids, pe.k), 0))}</td>)}</tr></React.Fragment>;
            })}<tr className="bg-slate-100 font-extrabold"><td className={`${st} text-center`}>GRAND TOTAL</td>{Q.map((D, L) => <td className={`${st} text-right`} key={L}>{Bs(k.installments.reduce((Y, Z, ue) => Y + he(D.ids, ue), 0))}</td>)}</tr></tbody></table></div>{O && !!k.boarding_fees.length && <><h3 className={`${gr} border-t`}>Boarding fees</h3><div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th className={kt}>Instalments</th>{H.map(D => <th className={`${kt} text-right`} key={D}>{bo(D)}</th>)}</tr></thead><tbody>{k.boarding_fees.map(D => <tr key={D.id}><td className={st}>{D.name}{D.optional && <span className="ml-2 text-[10px] font-semibold uppercase rounded-full bg-slate-100 text-slate-500 px-2 py-0.5">Optional</span>}</td>{H.map(L => <td className={`${st} text-right`} key={L}>{D.amounts[String(L)] ? Bs(D.amounts[String(L)]) : "-"}</td>)}</tr>)}<tr className="bg-slate-50 font-bold"><td className={`${st} text-center`}>TOTAL</td>{H.map(D => <td className={`${st} text-right`} key={D}>{Bs(pr(k.boarding_fees.filter(L => !L.optional).map(L => L.amounts[String(D)])))}</td>)}</tr></tbody></table></div></>}<div className="p-5 space-y-4 border-t border-slate-200">{!!k.notes && <p className="text-sm text-slate-700"><b>NOTE:</b>{" "}{k.notes}</p>}<div className="space-y-2"><p className="text-sm font-bold uppercase tracking-wider text-slate-700">All payments should be done through:</p>{!q.accepted_methods.length && <p className="text-sm text-slate-500">No payment method set.</p>}{q.accepted_methods.includes("BANK") && <ul className="text-sm text-slate-700 space-y-1">{q.bank_accounts.map((D, L) => <li key={L}><b>{D.bank}{D.purpose ? ` [${D.purpose}]` : ""}:</b>{" A/C No. "}{D.account_no}{" · A/C NAME: "}{D.account_name}</li>)}</ul>}{q.accepted_methods.includes("MOBILE_MONEY") && <ul className="text-sm text-slate-700 space-y-1">{q.mobile_money_accounts.map((D, L) => <li key={L}><b>{D.operator}:</b>{" "}{D.number}{" · NAME: "}{D.account_name}</li>)}</ul>}<p className="text-xs text-slate-500">{"Change these in "}<Link className="text-primary font-semibold" to="/admin-dashboard/settings">Settings</Link>.</p></div></div></div></div>;
};
