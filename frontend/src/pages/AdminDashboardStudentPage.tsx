// @ts-nocheck
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { API_BASE_URL, CbComponent, IbComponent, ObComponent, PtComponent, RbComponent, apiMessage, authHeaders, xe, ye } from "./AdminDashboardLayout";
import { VeComponent } from "./LandingPage";

export const po = {
  first_name: "",
  middle_name: "",
  last_name: "",
  gender: "",
  date_of_birth: "",
  admission_no: "",
  residence: "DAY",
  class_level_id: "",
  sub_class_level_id: "",
  parent_id: "",
  email: "",
  phone: "",
  temp_password: ""
};

export const AdminDashboardStudentPage = () => {
  const a = useNavigate();
  const [n] = useSearchParams();
  const r = n.get("id");
  const [o, c] = React.useState(po);
  const [m, h] = React.useState(null);
  const [x, p] = React.useState(true);
  const [saving, y] = React.useState(false);
  const [b, j] = React.useState(false);
  const [C, N] = React.useState(null);
  const [w, _] = React.useState(null);
  const T = X => P => c(A => ({
    ...A,
    [X]: P
  }));
  const k = X => ({
    value: o[X],
    onChange: P => T(X)(P.target.value)
  });
  React.useEffect(() => {
    _(null);
    p(true);
    (async () => {
      try {
        const P = await axios.get(`${API_BASE_URL}/api/student/form-options`, {
          headers: authHeaders()
        });
        if (h(P.data), r) {
          const A = await axios.get(`${API_BASE_URL}/api/student/user/${r}`, {
            headers: authHeaders()
          });
          c({
            ...po,
            ...A.data,
            residence: A.data.residence || "DAY",
            temp_password: ""
          });
          j(!!A.data.email);
          N({
            cls: A.data.class_level_id || "",
            sub: A.data.sub_class_level_id || ""
          });
        } else {
          c({
            ...po,
            residence: P.data.residence_types?.length === 1 ? P.data.residence_types[0] : "DAY"
          });
          j(false);
          N(null);
        }
      } catch (P) {
        toast.error(apiMessage(P, "Could not load the form"));
        if (r) {
          a("/admin-dashboard/users");
        }
      } finally {
        p(false);
      }
    })();
  }, [r, a]);
  const O = React.useMemo(() => m?.class_levels.find(X => X.id === o.class_level_id)?.streams || [], [m, o.class_level_id]);
  const B = (m?.residence_types || []).length > 1;
  const S = o.email.trim() !== "";
  const M = O.length > 0;
  const V = !!r && !!C && C.sub === "" && C.cls === o.class_level_id;
  const required = S && (!r || !b);
  const le = async X => {
    X.preventDefault();
    y(true);
    try {
      if (r) {
        await axios.put(`${API_BASE_URL}/api/student/user/${r}`, o, {
          headers: authHeaders()
        });
        toast.success("Student updated");
        a("/admin-dashboard/users");
      } else {
        const P = await axios.post(`${API_BASE_URL}/api/student`, o, {
          headers: authHeaders()
        });
        _({
          name: `${o.first_name} ${o.last_name}`.trim(),
          email: S ? o.email.trim().toLowerCase() : null,
          password: o.temp_password,
          admission_no: P.data?.person?.admission_no
        });
      }
    } catch (P) {
      toast.error(apiMessage(P, "Failed to save student"));
    } finally {
      y(false);
    }
  };
  if (w) {
    return <div className="flex-1 overflow-y-auto p-6 md:p-8"><ObComponent title="Student created" name={`${w.name}${w.admission_no ? ` · Adm ${w.admission_no}` : ""}`} email={w.email} password={w.password} onAnother={() => {
        c({
          ...po,
          residence: o.residence,
          class_level_id: o.class_level_id,
          sub_class_level_id: o.sub_class_level_id
        });
        _(null);
      }} onBack={() => a("/admin-dashboard/users")} /></div>;
  }
  const U = !x && m && m.class_levels.length === 0;
  return <div className="flex-1 overflow-y-auto p-6 md:p-8"><h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">{r ? "Edit Student" : "Add Student"}</h2>{x ? <p className="text-sm text-slate-500">Loading...</p> : U ? <div className={`${ye} p-6 max-w-3xl text-sm text-slate-600`}>Students are placed in a class, and your school has none yet. Add classes first under{" "}<Link className="text-primary font-semibold" to="/admin-dashboard/classes">Classes</Link>.</div> : <form className="max-w-3xl space-y-6" onSubmit={le}><section className={`${ye} p-6 space-y-6`}><h3 className="text-base font-bold text-slate-900 dark:text-white">Personal information</h3><div className="grid grid-cols-1 md:grid-cols-3 gap-6"><PtComponent label="First name" required={true}><input className={xe} maxLength={50} required={true} {...k("first_name")} /></PtComponent><PtComponent label="Middle name"><input className={xe} maxLength={50} {...k("middle_name")} /></PtComponent><PtComponent label="Last name" required={true}><input className={xe} maxLength={50} required={true} {...k("last_name")} /></PtComponent><PtComponent label="Gender" required={true}><RbComponent value={o.gender} onChange={T("gender")} /></PtComponent><PtComponent label="Date of birth" required={true}><input className={xe} type="date" required={true} max={new Date().toISOString().slice(0, 10)} {...k("date_of_birth")} /></PtComponent><PtComponent label="Admission number" hint="Leave empty to generate one"><input className={xe} maxLength={50} {...k("admission_no")} /></PtComponent></div></section><section className={`${ye} p-6 space-y-6`}><h3 className="text-base font-bold text-slate-900 dark:text-white">Class and family</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><PtComponent label={`Class (${m?.academic_year ?? ""})`} required={true}><VeComponent className={xe} required={true} value={o.class_level_id} onChange={X => c(P => ({
              ...P,
              class_level_id: X.target.value,
              sub_class_level_id: ""
            }))}><option value="">Select class</option>{m?.class_levels.map(X => <option value={X.id} key={X.id}>{X.label}</option>)}</VeComponent></PtComponent><PtComponent label="Sub-class" required={M && !V} hint={M ? V ? "Not placed yet: pick one when you can" : "This class is split into sub-classes" : "This class has no sub-classes: students belong to the class itself"}><VeComponent className={xe} required={M && !V} value={o.sub_class_level_id} disabled={!M} onChange={X => T("sub_class_level_id")(X.target.value)}><option value="">{M ? "Select sub-class" : "Whole class"}</option>{O.map(X => <option value={X.id} key={X.id}>{X.name}</option>)}</VeComponent></PtComponent>{B && <PtComponent label="Day or boarding" required={true} hint="Boarders are charged the boarding fees"><VeComponent className={xe} required={true} value={o.residence} onChange={X => T("residence")(X.target.value)}><option value="DAY">Day scholar</option><option value="BOARDING">Boarding scholar</option></VeComponent></PtComponent>}<div className="md:col-span-2"><PtComponent label="Parent / guardian" hint={m?.parents.length ? "Pick the parent so they can follow this student." : "No parents yet. Add the parent first, then come back."}><div className="flex gap-2"><VeComponent className={xe} value={o.parent_id} onChange={X => T("parent_id")(X.target.value)}><option value="">No parent linked</option>{m?.parents.map(X => <option value={X.id} key={X.id}>{X.name}{X.phone ? ` · ${X.phone}` : X.email ? ` · ${X.email}` : ""}</option>)}</VeComponent><Link to="/admin-dashboard/parent" className="shrink-0 px-4 flex items-center rounded-lg bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/20">New parent</Link></div></PtComponent></div></div></section><section className={`${ye} p-6 space-y-6`}><div><h3 className="text-base font-bold text-slate-900 dark:text-white">Sign-in (optional)</h3><p className="text-xs text-slate-500 mt-0.5">Students without an email have no login.</p></div><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><PtComponent label="Email"><input className={xe} type="email" {...k("email")} /></PtComponent><PtComponent label="Phone" hint="e.g. 0712345678"><input className={xe} type="tel" {...k("phone")} /></PtComponent></div>{S && <IbComponent value={o.temp_password} onChange={T("temp_password")} required={required} label={r && b ? "Reset password (optional)" : "Temporary password"} hint={r && b ? "Leave empty to keep the current password." : undefined} />}</section><CbComponent saving={saving} editing={!!r} label="Create student" onCancel={() => a("/admin-dashboard/users")} /></form>}</div>;
};
