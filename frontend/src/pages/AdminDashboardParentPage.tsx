// @ts-nocheck
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL, CbComponent, IbComponent, ObComponent, PtComponent, RbComponent, Te, apiMessage, authHeaders, xe, ye } from "./AdminDashboardLayout";

export const go = {
  first_name: "",
  middle_name: "",
  last_name: "",
  email: "",
  phone: "",
  gender: "",
  temp_password: ""
};

export const Rb = ({
  api,
  noun,
  editExtra,
  afterCreate
}) => {
  const c = useNavigate();
  const [m] = useSearchParams();
  const h = m.get("id");
  const [x, p] = React.useState(go);
  const [g, y] = React.useState(!!h);
  const [saving, j] = React.useState(false);
  const [C, N] = React.useState(null);
  const w = k => O => p(B => ({
    ...B,
    [k]: O
  }));
  const _ = k => ({
    value: x[k],
    onChange: O => w(k)(O.target.value)
  });
  React.useEffect(() => {
    if (N(null), !h) {
      p(go);
      y(false);
      return;
    }
    y(true);
    axios.get(`${API_BASE_URL}/api/${api}/user/${h}`, {
      headers: authHeaders()
    }).then(k => p({
      ...go,
      ...k.data,
      temp_password: ""
    })).catch(k => {
      toast.error(apiMessage(k, `Could not load this ${noun.toLowerCase()}`));
      c("/admin-dashboard/users");
    }).finally(() => y(false));
  }, [h, api, noun, c]);
  const T = async k => {
    k.preventDefault();
    j(true);
    try {
      if (h) {
        await axios.put(`${API_BASE_URL}/api/${api}/user/${h}`, x, {
          headers: authHeaders()
        });
        toast.success(`${noun} updated`);
        c("/admin-dashboard/users");
      } else {
        const O = await axios.post(`${API_BASE_URL}/api/${api}`, x, {
          headers: authHeaders()
        });
        N({
          id: O.data?.person?.id,
          name: `${x.first_name} ${x.last_name}`.trim(),
          email: x.email.trim().toLowerCase(),
          password: x.temp_password
        });
      }
    } catch (O) {
      toast.error(apiMessage(O, `Failed to save ${noun.toLowerCase()}`));
    } finally {
      j(false);
    }
  };
  return C ? <div className="flex-1 overflow-y-auto p-6 md:p-8"><ObComponent title={`${noun} account created`} name={C.name} email={C.email} password={C.password} extraAction={afterCreate && C.id ? {
      label: afterCreate.label,
      onClick: () => c(afterCreate.path(C.id))
    } : undefined} onAnother={() => {
      p(go);
      N(null);
    }} onBack={() => c("/admin-dashboard/users")} /></div> : <div className="flex-1 overflow-y-auto p-6 md:p-8"><h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">{h ? `Edit ${noun}` : `Add ${noun}`}</h2>{g ? <p className="text-sm text-slate-500">Loading...</p> : <form className="max-w-3xl space-y-6" onSubmit={T}><section className={`${ye} p-6 space-y-6`}><div><h3 className="text-base font-bold text-slate-900 dark:text-white">Personal information</h3><p className="text-xs text-slate-500 mt-0.5">The email is how they sign in.</p></div><div className="grid grid-cols-1 md:grid-cols-3 gap-6"><PtComponent label="First name" required={true}><input className={xe} maxLength={50} required={true} {..._("first_name")} /></PtComponent><PtComponent label="Middle name"><input className={xe} maxLength={50} {..._("middle_name")} /></PtComponent><PtComponent label="Last name" required={true}><input className={xe} maxLength={50} required={true} {..._("last_name")} /></PtComponent><PtComponent label="Gender" required={true}><RbComponent value={x.gender} onChange={w("gender")} /></PtComponent><PtComponent label="Email" required={true}><input className={xe} type="email" required={true} {..._("email")} /></PtComponent><PtComponent label="Phone" hint="e.g. 0712345678"><input className={xe} type="tel" {..._("phone")} /></PtComponent></div></section><section className={`${ye} p-6`}><IbComponent value={x.temp_password} onChange={w("temp_password")} required={!h} label={h ? "Reset password (optional)" : "Temporary password"} hint={h ? "Leave empty to keep the current password. A new one must be changed at next sign-in." : undefined} /></section><CbComponent saving={saving} editing={!!h} label={`Create ${noun.toLowerCase()}`} onCancel={() => c("/admin-dashboard/users")} /></form>}{h && !g && editExtra && <div className="mt-6">{editExtra(h)}</div>}</div>;
};

export const IS = ({
  userId
}) => {
  const [n, r] = React.useState("");
  const [o, c] = React.useState(null);
  const [m, h] = React.useState([]);
  const [x, p] = React.useState("");
  const [g, y] = React.useState("");
  const [b, j] = React.useState(false);
  const C = React.useCallback(async () => {
    try {
      const k = await axios.get(`${API_BASE_URL}/api/parent/user/${userId}/children`, {
        headers: authHeaders()
      });
      r(k.data.parent_id);
      c(k.data.children);
      h(k.data.available);
    } catch (k) {
      toast.error(apiMessage(k, "Could not load students"));
      c([]);
    }
  }, [userId]);
  React.useEffect(() => {
    C();
  }, [C]);
  const N = React.useMemo(() => {
    const k = g.trim().toLowerCase();
    return m.filter(O => !k || `${O.name} ${O.admission_no} ${O.class_label}`.toLowerCase().includes(k)).slice(0, 100);
  }, [m, g]);
  const w = m.find(k => k.id === x);
  const _ = async () => {
    if (w && !(w.current_parent && !window.confirm(`${w.name} is currently linked to ${w.current_parent}. Move them to this parent?`))) {
      j(true);
      try {
        await axios.post(`${API_BASE_URL}/api/parent/children`, {
          parent_id: n,
          student_id: w.id
        }, {
          headers: authHeaders()
        });
        toast.success("Student linked");
        p("");
        await C();
      } catch (k) {
        toast.error(apiMessage(k, "Could not link this student"));
      } finally {
        j(false);
      }
    }
  };
  const T = async k => {
    if (window.confirm(`Unlink ${k.name} from this parent?`)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/parent/children/${k.id}`, {
          headers: authHeaders()
        });
        toast.success("Student unlinked");
        await C();
      } catch (O) {
        toast.error(apiMessage(O, "Could not unlink this student"));
      }
    }
  };
  return <section className={`${ye} p-6 space-y-5 max-w-3xl`}><div><h3 className="text-base font-bold text-slate-900 dark:text-white">Students</h3><p className="text-xs text-slate-500 mt-0.5">The children of this parent. A student has one parent record.</p></div>{o === null ? <p className="text-sm text-slate-500">Loading...</p> : o.length === 0 ? <p className="text-sm text-slate-500">No students linked yet.</p> : <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">{o.map(k => <li className="px-4 py-3 flex items-center justify-between gap-3" key={k.id}><span className="text-sm"><span className="font-semibold text-slate-800">{k.name}</span><span className="text-slate-500">{" "}{"· "}{k.class_label}{k.admission_no ? ` · ${k.admission_no}` : ""}</span></span><button type="button" className="text-slate-400 hover:text-red-600" title="Unlink" onClick={() => T(k)}><span className="material-symbols-outlined text-lg">link_off</span></button></li>)}</ul>}<div className="space-y-2"><label className={Te}>Link a student</label><input className={xe} placeholder="Search by name, admission number or class" value={g} onChange={k => y(k.target.value)} /><select className={xe} value={x} onChange={k => p(k.target.value)} size={Math.min(6, Math.max(2, N.length))}>{N.map(k => <option value={k.id} key={k.id}>{k.name}{" · "}{k.class_label}{k.admission_no ? ` · ${k.admission_no}` : ""}{k.current_parent ? ` (parent: ${k.current_parent})` : ""}</option>)}</select>{!N.length && <p className="text-xs text-slate-500">No matching students. Add students from the Students page first.</p>}</div><div className="flex justify-end"><button type="button" disabled={b || !w} className="px-6 py-2 text-sm font-semibold bg-primary text-white rounded-lg hover:opacity-90 disabled:opacity-60" onClick={_}>{b ? "Linking..." : "Link student"}</button></div></section>;
};

export const AdminDashboardParentPage = () => <Rb api="parent" noun="Parent" editExtra={userId => <IS userId={userId} />} afterCreate={{
  label: "Link students",
  path: a => `/admin-dashboard/parent?id=${a}`
}} />;
