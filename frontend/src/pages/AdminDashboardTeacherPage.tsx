// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL, Te, apiMessage, authHeaders, xe, ye } from "./AdminDashboardLayout";
import { VeComponent } from "./LandingPage";
import { Rb } from "./AdminDashboardParentPage";

export const D0 = {
  HEAD_TEACHER: "Head teacher",
  ACADEMIC: "Academic",
  DISCIPLINE: "Discipline",
  CLASS_TEACHER: "Class teacher"
};

export const JS = ({
  userId
}) => {
  const [n, r] = React.useState("");
  const [o, c] = React.useState(null);
  const [m, h] = React.useState([]);
  const [value, p] = React.useState("");
  const [g, y] = React.useState("");
  const [b, j] = React.useState("");
  const [C, N] = React.useState(false);
  const w = React.useCallback(async () => {
    try {
      const [S, M] = await Promise.all([axios.get(`${API_BASE_URL}/api/teacher/user/${userId}/roles`, {
        headers: authHeaders()
      }), axios.get(`${API_BASE_URL}/api/student/form-options`, {
        headers: authHeaders()
      })]);
      r(S.data.teacher_id);
      c(S.data.roles);
      h(M.data.class_levels);
    } catch (S) {
      toast.error(apiMessage(S, "Could not load roles"));
      c([]);
    }
  }, [userId]);
  React.useEffect(() => {
    w();
  }, [w]);
  const _ = m.find(S => S.id === g)?.streams || [];
  const T = !!value && (value !== "CLASS_TEACHER" || !!g);
  const k = async S => axios.post(`${API_BASE_URL}/api/teacher/roles`, {
    teacher_id: n,
    role: value,
    class_level_id: value === "CLASS_TEACHER" ? g : undefined,
    sub_class_level_id: value === "CLASS_TEACHER" && b ? b : undefined,
    replace: S
  }, {
    headers: authHeaders()
  });
  const O = async () => {
    N(true);
    try {
      try {
        await k(false);
      } catch (S) {
        if (S?.response?.data?.code !== "ROLE_TAKEN") {
          throw S;
        }
        const M = S.response.data.holder || "Another teacher";
        if (!window.confirm(`${M} already holds this role. Give it to this teacher instead?`)) {
          return;
        }
        await k(true);
      }
      toast.success("Role assigned");
      p("");
      y("");
      j("");
      await w();
    } catch (S) {
      toast.error(apiMessage(S, "Failed to assign role"));
    } finally {
      N(false);
    }
  };
  const B = async S => {
    try {
      await axios.delete(`${API_BASE_URL}/api/teacher/roles/${S.id}`, {
        headers: authHeaders()
      });
      toast.success("Role removed");
      await w();
    } catch (M) {
      toast.error(apiMessage(M, "Failed to remove role"));
    }
  };
  return <section className={`${ye} p-6 space-y-5 max-w-3xl`}><div><h3 className="text-base font-bold text-slate-900 dark:text-white">Roles</h3><p className="text-xs text-slate-500 mt-0.5">A teacher can hold several roles. Without any role they are a normal teacher.</p></div>{o === null ? <p className="text-sm text-slate-500">Loading...</p> : o.length === 0 ? <p className="text-sm text-slate-500">No extra roles yet.</p> : <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">{o.map(S => <li className="px-4 py-3 flex items-center justify-between gap-3" key={S.id}><span className="text-sm font-semibold text-slate-800">{D0[S.role] || S.role}{S.scope && <span className="font-normal text-slate-500">{" · "}{S.scope}</span>}</span><button type="button" className="text-slate-400 hover:text-red-600" title="Remove" onClick={() => B(S)}><span className="material-symbols-outlined text-lg">close</span></button></li>)}</ul>}<div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end"><div className="space-y-1.5"><label className={Te}>Add a role</label><VeComponent className={xe} value={value} onChange={S => {
          p(S.target.value);
          y("");
          j("");
        }}><option value="">Choose role</option>{Object.entries(D0).map(([S, M]) => <option value={S} key={S}>{M}</option>)}</VeComponent></div>{value === "CLASS_TEACHER" && <><div className="space-y-1.5"><label className={Te}>Class</label><VeComponent className={xe} value={g} onChange={S => {
            y(S.target.value);
            j("");
          }}><option value="">Choose class</option>{m.map(S => <option value={S.id} key={S.id}>{S.label}</option>)}</VeComponent></div><div className="space-y-1.5"><label className={Te}>For</label><VeComponent className={xe} value={b} disabled={!g} onChange={S => j(S.target.value)}><option value="">Whole class</option>{_.map(S => <option value={S.id} key={S.id}>{"Sub-class "}{S.name}</option>)}</VeComponent></div></>}</div>{value === "CLASS_TEACHER" && !m.length && <p className="text-xs text-amber-700">Add classes first (Classes page).</p>}<div className="flex justify-end"><button type="button" disabled={C || !T} className="px-6 py-2 text-sm font-semibold bg-primary text-white rounded-lg hover:opacity-90 disabled:opacity-60" onClick={O}>{C ? "Saving..." : "Add role"}</button></div></section>;
};

export const AdminDashboardTeacherPage = () => <Rb api="teacher" noun="Teacher" editExtra={userId => <JS userId={userId} />} afterCreate={{
  label: "Assign roles",
  path: a => `/admin-dashboard/teacher?id=${a}`
}} />;
