// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { API_BASE_URL, apiMessage, authHeaders, usePermissions, xe, ye } from "./AdminDashboardLayout";
import { VeComponent } from "./LandingPage";
import { Rt, js } from "./SystemAdminDashboardSchoolsPage";

export const Uu = "__none__";

export const I0 = ({
  current,
  teachers,
  classId,
  subId,
  label,
  onChanged
}) => {
  const [h, x] = React.useState(false);
  const p = async g => {
    x(true);
    try {
      if (g) {
        await axios.post(`${API_BASE_URL}/api/teacher/roles`, {
          teacher_id: g,
          role: "CLASS_TEACHER",
          class_level_id: classId,
          sub_class_level_id: subId,
          replace: true
        }, {
          headers: authHeaders()
        });
      } else {
        if (current) {
          await axios.delete(`${API_BASE_URL}/api/teacher/roles/${current.role_id}`, {
            headers: authHeaders()
          });
        }
      }
      toast.success("Class teacher updated");
      onChanged();
    } catch (y) {
      toast.error(apiMessage(y, "Could not update the class teacher"));
    } finally {
      x(false);
    }
  };
  return <div className="space-y-1"><label className="text-xs font-medium text-slate-500">{label}</label><VeComponent className={xe} disabled={h} value={current?.teacher_id || ""} onChange={g => p(g.target.value)}><option value="">None</option>{teachers.map(g => <option value={g.id} key={g.id}>{g.name}</option>)}</VeComponent></div>;
};

export const AdminDashboardClassLevelDetailsPage = () => {
  const a = useNavigate();
  const n = usePermissions();
  const r = n.can.edit_classes;
  const o = n.can.edit_class_teacher;
  const c = n.can.move_students;
  const m = n.can.edit_users;
  const [h] = useSearchParams();
  const x = h.get("id");
  const [p, g] = React.useState(null);
  const [y, b] = React.useState(true);
  const [j, C] = React.useState(null);
  const [N, w] = React.useState(null);
  const [_, T] = React.useState(false);
  const [k, O] = React.useState("ALL");
  const [B, S] = React.useState("");
  const [M, V] = React.useState([]);
  const [value, le] = React.useState("");
  const [teachers, X] = React.useState([]);
  const onChanged = React.useCallback(async () => {
    if (x) {
      try {
        const I = await axios.get(`${API_BASE_URL}/api/class-level/details/${x}`, {
          headers: authHeaders()
        });
        g(I.data);
      } catch (I) {
        toast.error(apiMessage(I, "Could not load this class"));
        a("/admin-dashboard/classes");
      } finally {
        b(false);
      }
    }
  }, [x, a]);
  React.useEffect(() => {
    if (o) {
      axios.get(`${API_BASE_URL}/api/teacher/list`, {
        headers: authHeaders()
      }).then(I => X(I.data.teachers)).catch(() => X([]));
    }
  }, [o]);
  React.useEffect(() => {
    if (x) {
      onChanged();
    } else {
      a("/admin-dashboard/classes");
    }
  }, [x, onChanged, a]);
  const A = React.useMemo(() => Object.fromEntries((p?.sub_classes || []).map(I => [I.id, I.name])), [p]);
  const z = async () => {
    if (!p || j === null) {
      return;
    }
    const I = Array.from(new Set(j.split(/[,\n]/).map(L => L.trim()).filter(Boolean)));
    if (!I.length) {
      return;
    }
    T(true);
    let D = 0;
    try {
      for (const L of I) {
        await axios.post(`${API_BASE_URL}/api/class-level/sub-class-level/create`, {
          class_level_id: p.id,
          name: L
        }, {
          headers: authHeaders()
        });
        D++;
      }
      toast.success(`${D} sub-class${D === 1 ? "" : "es"} added`);
      C(null);
    } catch (L) {
      toast.error(`${apiMessage(L, "Failed to add")}${D ? ` (${D} added before this)` : ""}`);
    } finally {
      T(false);
      await onChanged();
    }
  };
  const R = async () => {
    if (N) {
      T(true);
      try {
        await axios.put(`${API_BASE_URL}/api/class-level/sub-class-level/update/${N.id}`, {
          name: N.name
        }, {
          headers: authHeaders()
        });
        w(null);
        toast.success("Renamed");
        await onChanged();
      } catch (I) {
        toast.error(apiMessage(I, "Failed to rename"));
      } finally {
        T(false);
      }
    }
  };
  const $ = async (I, D) => {
    if (window.confirm(`Delete sub-class ${D}?`)) {
      try {
        await axios.delete(`${API_BASE_URL}/api/class-level/sub-class-level/delete/${I}`, {
          headers: authHeaders()
        });
        toast.success("Sub-class deleted");
        if (k === I) {
          O("ALL");
        }
        await onChanged();
      } catch (L) {
        toast.error(apiMessage(L, "Failed to delete"));
      }
    }
  };
  const q = async (I, D) => {
    if (!(!p || !I.length)) {
      T(true);
      try {
        await axios.put(`${API_BASE_URL}/api/class-level/assign-stream`, {
          class_level_id: p.id,
          sub_class_level_id: D || null,
          student_ids: I
        }, {
          headers: authHeaders()
        });
        toast.success(I.length === 1 ? "Student moved" : `${I.length} students moved`);
        V(L => L.filter(Y => !I.includes(Y)));
        await onChanged();
      } catch (L) {
        toast.error(apiMessage(L, "Failed to move students"));
      } finally {
        T(false);
      }
    }
  };
  const Q = async I => {
    if (!(!p || !I.length) && window.confirm(`Remove ${I.length === 1 ? "this student" : I.length + " students"} from ${p.label}? Their accounts stay; they will just have no class.`)) {
      T(true);
      try {
        await axios.put(`${API_BASE_URL}/api/class-level/remove-students`, {
          class_level_id: p.id,
          student_ids: I
        }, {
          headers: authHeaders()
        });
        toast.success("Removed from the class");
        V(D => D.filter(L => !I.includes(L)));
        await onChanged();
      } catch (D) {
        toast.error(apiMessage(D, "Failed to remove students"));
      } finally {
        T(false);
      }
    }
  };
  const he = React.useMemo(() => {
    const I = B.trim().toLowerCase();
    return (p?.roster || []).filter(D => k === Uu && D.sub_class_level_id || k !== "ALL" && k !== Uu && D.sub_class_level_id !== k ? false : !I || D.name.toLowerCase().includes(I) || D.admission_no.toLowerCase().includes(I));
  }, [p, k, B]);
  const ge = js(he, [k, B, p?.id]);
  if (y || !p) {
    return <div className="p-8 text-sm text-slate-500">Loading...</div>;
  }
  const H = p.mode === "SPLIT";
  const te = ge.slice.length > 0 && ge.slice.every(I => M.includes(I.student_id));
  return <div className="p-8 overflow-y-auto space-y-8"><div className="flex flex-col md:flex-row md:items-end justify-between gap-4"><div><Link to="/admin-dashboard/classes" className="text-xs font-semibold uppercase tracking-widest text-slate-500 hover:text-primary">← Classes</Link><h1 className="text-3xl font-bold text-slate-900 tracking-tight mt-2">{p.label}</h1><p className="text-slate-500 mt-1 text-sm">{p.students.total}{" student"}{p.students.total === 1 ? "" : "s"}{" · "}{p.students.male}{" boys · "}{p.students.female}{" girls"}</p></div>{m && <Link to="/admin-dashboard/student" className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90"><span className="material-symbols-outlined text-lg">person_add</span>Add student</Link>}</div><section className={`${ye} p-6 space-y-5`}><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-lg font-bold text-slate-900">{H ? "Sub-classes" : "Whole class"}</h2><p className="text-sm text-slate-500 mt-1 max-w-xl">{H ? `${p.label} is split into sub-classes. Every student belongs to one of them.` : `${p.label} runs as one class: students belong to it directly. Split it into sub-classes (for example A and B) only if your school needs that.`}</p></div>{r && j === null && <button type="button" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/20" onClick={() => C("")}><span className="material-symbols-outlined text-lg">{H ? "add" : "call_split"}</span>{H ? "Add sub-class" : "Split into sub-classes"}</button>}</div>{r && j !== null && <div className="rounded-lg bg-slate-50 p-4 space-y-3"><label className="text-sm font-medium text-slate-700">Sub-class names</label><input className={xe} autoFocus={true} maxLength={80} placeholder="A, B, C" value={j} onChange={I => C(I.target.value)} onKeyDown={I => I.key === "Enter" && (I.preventDefault(), z())} /><p className="text-xs text-slate-500">Separate several names with commas. Each name can be up to 10 characters.</p><div className="flex justify-end gap-2"><button type="button" className="px-4 py-2 text-sm font-medium text-slate-600" onClick={() => C(null)}>Cancel</button><button type="button" disabled={_ || !j.trim()} className="px-5 py-2 text-sm font-semibold bg-primary text-white rounded-lg disabled:opacity-60" onClick={z}>{_ ? "Adding..." : "Add"}</button></div>{!H && p.students.total > 0 && <p className="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2">{"The "}{p.students.total}{" student"}{p.students.total === 1 ? "" : "s"}{' already in this class will show as "not placed" until you move them into a sub-class.'}</p>}</div>}<div className="max-w-sm">{o ? <I0 current={p.class_teacher} teachers={teachers} classId={p.id} label={H ? "Overall class teacher (whole class, optional)" : "Class teacher"} onChanged={onChanged} /> : <div className="space-y-1"><p className="text-xs font-medium text-slate-500">{H ? "Overall class teacher" : "Class teacher"}</p><p className="text-sm font-semibold text-slate-900">{p.class_teacher?.name || "None"}</p></div>}</div>{H && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{p.sub_classes.map(I => <div className="rounded-xl border border-slate-200 p-4" key={I.id}>{N?.id === I.id ? <div className="flex gap-2"><input className={xe} autoFocus={true} maxLength={10} value={N.name} onChange={D => w({
              id: I.id,
              name: D.target.value
            })} onKeyDown={D => D.key === "Enter" && (D.preventDefault(), R())} /><button type="button" disabled={_ || !N.name.trim()} className="px-3 rounded-lg bg-primary text-white text-sm font-semibold disabled:opacity-60" onClick={R}>Save</button><button type="button" className="px-2 text-slate-500 text-sm" onClick={() => w(null)}>✕</button></div> : <><div className="flex items-start justify-between"><p className="text-lg font-bold text-slate-900">{p.label}{" "}{I.name}</p>{r && <div className="flex gap-1"><button type="button" title="Rename" className="p-1 text-slate-400 hover:text-primary" onClick={() => w({
                  id: I.id,
                  name: I.name
                })}><span className="material-symbols-outlined text-lg">edit</span></button><button type="button" title="Delete" className="p-1 text-slate-400 hover:text-red-600" onClick={() => $(I.id, I.name)}><span className="material-symbols-outlined text-lg">delete</span></button></div>}</div><p className="text-sm text-slate-500 mt-2">{I.students.total}{" student"}{I.students.total === 1 ? "" : "s"}{" · "}{I.students.male}{" boys · "}{I.students.female}{" girls"}</p><div className="mt-3">{o ? <I0 current={I.class_teacher} teachers={teachers} classId={p.id} subId={I.id} label="Class teacher" onChanged={onChanged} /> : <div className="space-y-1"><p className="text-xs font-medium text-slate-500">Class teacher</p><p className="text-sm font-semibold text-slate-900">{I.class_teacher?.name || "None"}</p></div>}</div></>}</div>)}</div>}{H && p.unassigned > 0 && <p className="text-sm font-medium text-amber-700 bg-amber-50 rounded-lg px-4 py-3">{p.unassigned}{" student"}{p.unassigned === 1 ? " is" : "s are"}{" not in a sub-class yet. Tick them below and choose where they go."}</p>}</section>{p.my_subjects && <section className={`${ye} p-6`}><h2 className="text-lg font-bold text-slate-900 mb-3">{"Subjects I teach in "}{p.label}</h2>{p.my_subjects.length === 0 ? <p className="text-sm text-slate-500">None. You are the class teacher only.</p> : <div className="flex flex-wrap gap-2">{p.my_subjects.map((I, D) => <span className="px-3 py-1 rounded-full bg-primary/10 text-sm font-semibold text-primary" key={`${I.subject_id}${D}`}>{I.name}{I.sub_class_level_id ? ` · ${p.sub_classes.find(L => L.id === I.sub_class_level_id)?.name || ""}` : ""}</span>)}</div>}</section>}<section className={`${ye} overflow-hidden`}><div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold text-slate-900">Students</h2><input className={`${xe} max-w-xs`} placeholder="Search name or admission no." value={B} onChange={I => S(I.target.value)} /></div>{H && <div className="px-6 pt-4 flex flex-wrap gap-2">{[{
          id: "ALL",
          label: `All (${p.students.total})`
        }, ...p.sub_classes.map(I => ({
          id: I.id,
          label: `${I.name} (${I.students.total})`
        })), ...(p.unassigned ? [{
          id: Uu,
          label: `Not placed (${p.unassigned})`
        }] : [])].map(I => <button type="button" className={`px-4 py-1.5 rounded-full text-sm font-medium border ${k === I.id ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`} onClick={() => O(I.id)} key={I.id}>{I.label}</button>)}</div>}{c && M.length > 0 && <div className="mx-6 mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-primary/5 px-4 py-3"><span className="text-sm font-semibold text-slate-700">{M.length}{" selected"}</span>{H && <><VeComponent className={`${xe} max-w-[200px]`} value={value} onChange={I => le(I.target.value)}><option value="">Move to...</option>{p.sub_classes.map(I => <option value={I.id} key={I.id}>{I.name}</option>)}</VeComponent><button type="button" disabled={_ || !value} className="px-4 py-2 text-sm font-semibold bg-primary text-white rounded-lg disabled:opacity-60" onClick={async () => {
            await q(M, value);
            le("");
          }}>Move</button></>}<button type="button" disabled={_} className="px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-60" onClick={() => Q(M)}>Remove from class</button></div>}<div className="overflow-x-auto mt-4"><table className="w-full text-left"><thead><tr className="bg-slate-50/60 text-xs font-bold uppercase tracking-wider text-slate-500">{c && <th className="pl-6 py-3 w-10"><input type="checkbox" checked={te} onChange={I => V(I.target.checked ? Array.from(new Set([...M, ...ge.slice.map(D => D.student_id)])) : M.filter(D => !ge.slice.some(L => L.student_id === D)))} /></th>}<th className="px-6 py-3">Name</th><th className="px-6 py-3">Adm. no</th><th className="px-6 py-3">Gender</th>{H && <th className="px-6 py-3">Sub-class</th>}</tr></thead><tbody className="divide-y divide-slate-50">{ge.slice.map(I => <tr className="hover:bg-slate-50/50" key={I.student_id}>{c && <td className="pl-6 py-3"><input type="checkbox" checked={M.includes(I.student_id)} onChange={D => V(D.target.checked ? [...M, I.student_id] : M.filter(L => L !== I.student_id))} /></td>}<td className="px-6 py-3 text-sm font-semibold text-slate-900">{m ? <Link className="hover:text-primary" to={`/admin-dashboard/student?id=${I.user_id}`}>{I.name}</Link> : I.name}</td><td className="px-6 py-3 text-sm text-slate-600">{I.admission_no || "--"}</td><td className="px-6 py-3 text-sm text-slate-600">{I.gender === "FEMALE" ? "Female" : "Male"}</td>{H && <td className="px-6 py-3">{c ? <VeComponent className={`${xe} max-w-[160px] py-1.5 ${I.sub_class_level_id ? "" : "border-amber-300 bg-amber-50"}`} value={I.sub_class_level_id || ""} disabled={_} onChange={D => q([I.student_id], D.target.value)}><option value="">Not placed</option>{p.sub_classes.map(D => <option value={D.id} key={D.id}>{A[D.id]}</option>)}</VeComponent> : <span className="text-sm text-slate-600">{I.sub_class_level_id ? A[I.sub_class_level_id] : "Not placed"}</span>}</td>}</tr>)}{!he.length && <tr><td colSpan={(H ? 5 : 4) - (c ? 0 : 1)} className="px-6 py-10 text-center text-sm text-slate-500">{p.students.total ? "No students match." : "No students in this class yet."}</td></tr>}</tbody></table></div><Rt page={ge.page} pageSize={ge.pageSize} total={ge.total} onPage={ge.setPage} onPageSize={ge.setPageSize} noun="students" /></section></div>;
};
