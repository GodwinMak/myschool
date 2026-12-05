// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { VeComponent } from "./LandingPage";

export const wo = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const Bu = ["A+", "A", "B+", "B", "C", "D", "E", "S", "F"];

export const X0 = () => {
  const a = localStorage.getItem("token");
  return {
    Authorization: a ? `Bearer ${a}` : ""
  };
};

export const _o = (a, n) => !!n && a.length === n.bands.length && n.bands.every(r => a.some(o => o.grade === r.grade && Number(o.start_value) === r.start_value && Number(o.end_value) === r.end_value));

export const GradingScalePage = () => {
  const a = JSON.parse(localStorage.getItem("school") || "null");
  const n = Array.isArray(a?.school_levels) ? a.school_levels : [];
  const r = React.useMemo(() => n, [n]);
  const [o, c] = React.useState(r[0] || "PRIMARY");
  const [m, h] = React.useState([]);
  const [x, p] = React.useState([]);
  const [g, y] = React.useState([]);
  const [b, j] = React.useState("necta");
  const [C, N] = React.useState(0);
  const [w, _] = React.useState(false);
  const [T, k] = React.useState(false);
  const [O, B] = React.useState(false);
  const S = g.find(A => A.school_level === o);
  const M = async () => {
    if (!(!a?.id || !o)) {
      try {
        const A = localStorage.getItem("token");
        const R = ((await axios.get(`${wo}/api/grade-format/${a.id}`, {
          headers: {
            Authorization: A ? `Bearer ${A}` : ""
          },
          params: {
            school_level: o
          }
        })).data.grades || []).map($ => ({
          id: $.id,
          grade: $.grade,
          start_value: String($.start_value),
          end_value: String($.end_value),
          points: $.points === null || $.points === undefined ? "" : String(Number($.points))
        }));
        if (h(R), B(R.length > 0), k(false), N($ => $ + 1), R.length > 0) {
          const $ = JSON.parse(localStorage.getItem("configProgress") || "{}");
          localStorage.setItem("configProgress", JSON.stringify({
            ...$,
            grading: true
          }));
          window.dispatchEvent(new Event("config-progress"));
        }
        p([]);
      } catch (A) {
        console.error("Error:", A.response || A);
        toast.error(A.response?.data?.message || "Failed to load grades");
      }
    }
  };
  React.useEffect(() => {
    if (r.length > 0) {
      c(r[0]);
    }
  }, [r.length]);
  React.useEffect(() => {
    M();
  }, [a?.id, o]);
  React.useEffect(() => {
    axios.get(`${wo}/api/grade-format/presets/list`, {
      headers: X0()
    }).then(A => y(A.data.presets || [])).catch(() => y([]));
  }, []);
  React.useEffect(() => {
    if (S && (m.length === 0 || _o(m, S))) {
      j("necta");
    } else {
      j("custom");
    }
  }, [C, g]);
  const V = async () => {
    if (!(!a?.id || !S)) {
      _(true);
      try {
        await axios.post(`${wo}/api/grade-format/apply-preset`, {
          school_id: a.id,
          preset_key: S.key
        }, {
          headers: X0()
        });
        toast.success(`${S.label} scale applied`);
        const A = JSON.parse(localStorage.getItem("configProgress") || "{}");
        localStorage.setItem("configProgress", JSON.stringify({
          ...A,
          grading: true
        }));
        window.dispatchEvent(new Event("config-progress"));
        await M();
      } catch (A) {
        toast.error(A.response?.data?.message || "Could not apply the NECTA scale");
      } finally {
        _(false);
        k(false);
      }
    }
  };
  const ee = () => {
    h(A => [...A, {
      grade: Bu[0],
      start_value: "",
      end_value: "",
      points: ""
    }]);
  };
  const le = (A, z) => {
    h(R => R.map(($, q) => q === A ? {
      ...$,
      ...z
    } : $));
  };
  const U = A => {
    h(z => {
      const R = z[A];
      if (R?.id) {
        p($ => [...$, R.id]);
      }
      return z.filter(($, q) => q !== A);
    });
  };
  const X = () => {
    const A = m.map(R => {
      const $ = Number(R.start_value);
      const q = Number(R.end_value);
      if (!Bu.includes(R.grade)) {
        throw new Error("Invalid grade");
      }
      if (Number.isNaN($) || Number.isNaN(q)) {
        throw new Error("Start and end values must be numbers");
      }
      if ($ > q) {
        throw new Error("Start value must be less than or equal to end value");
      }
      return {
        ...R,
        start_value: $,
        end_value: q
      };
    });
    const z = [...A].sort((R, $) => R.start_value - $.start_value);
    for (let R = 1; R < z.length; R += 1) if (z[R].start_value <= z[R - 1].end_value) {
      throw new Error("Grade ranges overlap");
    }
    return A;
  };
  const P = async () => {
    if (!(!a?.id || !o)) {
      try {
        const A = X();
        const z = localStorage.getItem("token");
        await axios.post(`${wo}/api/grade-format/bulk`, {
          school_id: a.id,
          school_level: o,
          ranges: A.map($ => ({
            id: $.id,
            grade: $.grade,
            start_value: $.start_value,
            end_value: $.end_value,
            points: $.points === "" || $.points === undefined ? null : Number($.points)
          })),
          delete_ids: x
        }, {
          headers: {
            Authorization: z ? `Bearer ${z}` : ""
          }
        });
        toast.success("Grading scale saved");
        const R = JSON.parse(localStorage.getItem("configProgress") || "{}");
        localStorage.setItem("configProgress", JSON.stringify({
          ...R,
          grading: true
        }));
        window.dispatchEvent(new Event("config-progress"));
        await M();
      } catch (A) {
        console.error("Error:", A.response || A);
        toast.error(A.response?.data?.message || A.message || "Failed to save grading scale");
      }
    }
  };
  return <><div className="tab-content p-6 sm:p-8" id="tab4"><div className="border-b border-gray-200 dark:border-gray-700 pb-5 mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4"><div><h3 className="text-lg leading-6 font-semibold text-gray-900 dark:text-white">Grading Scale Configuration</h3><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Define grade ranges and symbols for each education level.</p></div><span className="material-symbols-outlined text-gray-300 text-4xl">grade</span></div><div className="mb-8"><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Education Level to Configure</label><div className="flex flex-wrap gap-2">{r.map(A => <button className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${o === A ? "bg-primary text-white shadow-sm ring-2 ring-primary ring-offset-2 dark:ring-offset-gray-900" : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"}`} onClick={() => c(A)} type="button" key={A}>{A}</button>)}</div></div><div className="mb-8 grid gap-4 sm:grid-cols-2">{[{
          key: "necta",
          icon: "verified",
          title: "Use NECTA format",
          text: S ? `Grades and points are filled in automatically using ${S.label}.` : "No NECTA scale is available for this level.",
          disabled: !S
        }, {
          key: "custom",
          icon: "tune",
          title: "Custom scale",
          text: "Enter your own grades, marks and points.",
          disabled: false
        }].map(A => <button type="button" disabled={A.disabled} onClick={() => j(A.key)} aria-pressed={b === A.key} className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${b === A.key ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800"} ${A.disabled ? "cursor-not-allowed opacity-50" : ""}`} key={A.key}><span className={`material-symbols-outlined ${b === A.key ? "text-primary" : "text-gray-400"}`}>{A.icon}</span><span><span className="block text-sm font-semibold text-gray-900 dark:text-white">{A.title}</span><span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">{A.text}</span></span></button>)}</div>{b === "necta" && S && <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-surface-dark"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/50"><h4 className="font-medium text-gray-900 dark:text-white">{S.label}</h4>{_o(m, S) && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"><span className="material-symbols-outlined text-[16px]">check_circle</span>Applied</span>}</div><div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700"><thead className="bg-gray-50 dark:bg-gray-800"><tr>{["Grade", "Marks (%)", "Points"].map(A => <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400" key={A}>{A}</th>)}</tr></thead><tbody className="divide-y divide-gray-200 dark:divide-gray-700">{S.bands.map(A => <tr key={A.grade}><td className="px-6 py-2.5 text-sm font-semibold text-gray-900 dark:text-white">{A.grade}</td><td className="px-6 py-2.5 text-sm text-gray-600 dark:text-gray-300">{A.start_value}{" – "}{A.end_value}</td><td className="px-6 py-2.5 text-sm text-gray-600 dark:text-gray-300">{A.points}</td></tr>)}</tbody></table></div>{S.division && <div className="border-t border-gray-200 px-6 py-4 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-300"><p className="mb-2 font-medium text-gray-900 dark:text-white">{"Division (sum of points of the best "}{S.division.subjects}{" subjects)"}</p><div className="flex flex-wrap gap-2">{S.division.ranges.map(A => <span className="rounded-lg border border-gray-200 px-3 py-1 text-xs dark:border-gray-700" key={A.division}>{"Division "}{A.division}{": "}{A.min}–{A.max}</span>)}</div></div>}{!S.verified && <p className="mx-6 mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{`Please compare these marks with NECTA's latest circular before using them for official results. If your school differs, choose "Custom scale" and change any value.`}</p>}<div className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">{T ? <><span className="text-sm text-gray-600 dark:text-gray-300">{"This replaces the current scale for "}{o}.</span><button type="button" onClick={() => k(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button><button type="button" onClick={V} disabled={w} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50">{w ? "Applying…" : "Yes, apply"}</button></> : <button type="button" disabled={w || _o(m, S)} onClick={() => m.length > 0 ? k(true) : V()} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50">{_o(m, S) ? "NECTA scale applied" : w ? "Applying…" : "Apply NECTA scale"}</button>}</div></div>}{b === "custom" && <div className="grid grid-cols-1 xl:grid-cols-3 gap-8"><div className="xl:col-span-2"><div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm"><div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center"><h4 className="font-medium text-gray-900 dark:text-white">Grade Ranges</h4><button className="text-sm text-primary hover:text-primary-700 font-medium inline-flex items-center" onClick={ee} type="button"><span className="material-symbols-outlined text-base mr-1">add</span>Add Range</button></div><div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700"><thead className="bg-gray-50 dark:bg-gray-800"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">Grade</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">Min Score (%)</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">Max Score (%)</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Points (optional)</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">Actions</th></tr></thead><tbody className="bg-white dark:bg-surface-dark divide-y divide-gray-200 dark:divide-gray-700">{m.map((A, z) => <tr className="group hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors" key={A.id || z}><td className="px-6 py-3 whitespace-nowrap"><VeComponent className="block w-full py-1.5 pl-3 pr-8 text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-md focus:ring-primary focus:border-primary" value={A.grade} onChange={R => le(z, {
                        grade: R.target.value
                      })}>{Bu.map(R => <option value={R} key={R}>{R}</option>)}</VeComponent></td><td className="px-6 py-3 whitespace-nowrap"><div className="relative rounded-md shadow-sm"><input className="focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-md p-1.5" type="number" value={A.start_value} onChange={R => le(z, {
                          start_value: R.target.value
                        })} /></div></td><td className="px-6 py-3 whitespace-nowrap"><div className="relative rounded-md shadow-sm"><input className="focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-md p-1.5" type="number" value={A.end_value} onChange={R => le(z, {
                          end_value: R.target.value
                        })} /></div></td><td className="px-6 py-3 whitespace-nowrap"><input className="focus:ring-primary focus:border-primary block w-24 sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-md p-1.5" type="number" min={0} value={A.points} onChange={R => le(z, {
                        points: R.target.value
                      })} /></td><td className="px-6 py-3 whitespace-nowrap text-right text-sm font-medium"><button className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => U(z)} type="button"><span className="material-symbols-outlined text-lg">delete</span></button></td></tr>)}{m.length === 0 && <tr><td className="px-6 py-6 text-center text-sm text-gray-500 dark:text-gray-400" colSpan={5}>No grade ranges yet. Click "Add Range" to begin.</td></tr>}</tbody></table></div></div></div><div className="xl:col-span-1"><div className="bg-primary-50 dark:bg-gray-800/50 rounded-xl p-6 border border-primary-100 dark:border-gray-700 h-full"><h4 className="text-lg font-semibold text-primary-700 dark:text-primary-200 mb-4 flex items-center"><span className="material-symbols-outlined text-xl mr-2">info</span>Logic Summary</h4><div className="space-y-4 text-sm text-gray-600 dark:text-gray-300"><p>You are editing the scale for<strong className="text-gray-900 dark:text-white">{o}</strong>.</p><ul className="list-disc pl-5 space-y-2"><li>Ranges must be continuous and non-overlapping.</li><li>Start value must be less than or equal to end value.</li><li>Ensure the maximum value is 100% and minimum is 0%.</li></ul></div></div></div></div>}<div className="pt-6 mt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">{b === "custom" && <><button className="bg-white dark:bg-gray-800 py-2.5 px-6 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 mr-3" onClick={M} type="button">Cancel</button><button className="inline-flex justify-center py-2.5 px-6 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed" onClick={P} type="button">Save Grading Scale</button></>}{O ? <Link to="/configuration/finish" className="ml-3 inline-flex items-center gap-1 justify-center py-2.5 px-6 border border-primary rounded-lg text-sm font-medium text-primary hover:bg-primary/5 transition-colors">Continue<span className="material-symbols-outlined text-[18px]">arrow_forward</span></Link> : <span className="ml-3 inline-flex items-center py-2.5 px-6 text-sm text-gray-400">Save a scale to continue</span>}</div></div><ToastContainer position="top-right" autoClose={4e3} hideProgressBar={true} newestOnTop={false} closeOnClick={false} rtl={false} pauseOnFocusLoss={true} draggable={true} pauseOnHover={true} theme="colored" /></>;
};
