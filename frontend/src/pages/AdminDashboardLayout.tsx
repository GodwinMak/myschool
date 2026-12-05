// @ts-nocheck
import * as React from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { Navigate } from "react-router-dom";
import { io as _r } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import { NavLink } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { VeComponent } from "./LandingPage";
import { Em } from "./SystemAdminDashboardSchoolsPage";

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const authHeaders = () => {
  const a = localStorage.getItem("token");
  return {
    Authorization: a ? `Bearer ${a}` : ""
  };
};

export const apiMessage = (a, n) => a?.response?.data?.message || n;

export const B_ = () => {
  const a = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const n = new Uint32Array(10);
  crypto.getRandomValues(n);
  return Array.from(n, r => a[r % a.length]).join("");
};

export const xe = "w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-2.5 px-4 text-sm focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all disabled:opacity-60";

export const Te = "text-sm font-medium text-slate-700 dark:text-slate-300";

export const ye = "bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm";

export const PtComponent = ({
  label,
  required,
  hint,
  children
}) => <div className="space-y-1.5"><label className={Te}>{label}{" "}{required && <span className="text-red-500">*</span>}</label>{children}{hint && <p className="text-xs text-slate-500">{hint}</p>}</div>;

export const RbComponent = ({
  value,
  onChange
}) => <VeComponent className={xe} value={value} onChange={r => onChange(r.target.value)} required={true}><option value="">Select gender</option><option value="MALE">Male</option><option value="FEMALE">Female</option></VeComponent>;

export const IbComponent = ({
  value,
  onChange,
  required,
  label = "Temporary password",
  hint = "They will be asked to choose their own password the first time they sign in."
}) => {
  const [m, h] = React.useState(true);
  return <PtComponent label={label} required={required} hint={hint}><div className="flex gap-2"><input className={xe} type={m ? "text" : "password"} value={value} minLength={8} maxLength={72} autoComplete="new-password" placeholder="At least 8 characters" required={required} onChange={x => onChange(x.target.value)} /><button type="button" className="shrink-0 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-primary" title={m ? "Hide" : "Show"} onClick={() => h(x => !x)}><span className="material-symbols-outlined text-lg">{m ? "visibility_off" : "visibility"}</span></button><button type="button" className="shrink-0 px-4 rounded-lg bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/20" onClick={() => {
        onChange(B_());
        h(true);
      }}>Generate</button></div></PtComponent>;
};

export const _0 = ({
  label,
  value
}) => <div className="flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800 rounded-lg px-4 py-3"><div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p><p className="text-sm font-mono text-slate-900 dark:text-white truncate">{value}</p></div><button type="button" className="shrink-0 flex items-center gap-1 text-sm font-semibold text-primary hover:underline" onClick={async () => (await Em(value)) ? toast.success(`${label} copied`) : toast.error("Could not copy")}><span className="material-symbols-outlined text-base">content_copy</span>Copy</button></div>;

export const ObComponent = ({
  title,
  name,
  email,
  password,
  note,
  extraAction,
  onAnother,
  onBack
}) => <div className={`${ye} p-8 max-w-2xl mx-auto space-y-6`}><div className="flex items-center gap-3"><span className="material-symbols-outlined text-3xl text-emerald-600">check_circle</span><div><h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3><p className="text-sm text-slate-500">{name}</p></div></div>{email && password ? <div className="space-y-3"><p className="text-sm text-slate-600 dark:text-slate-300">{"Give these sign-in details to "}{name}. The password is shown only now, and they must change it the first time they sign in.</p><_0 label="Email" value={email} /><_0 label="Temporary password" value={password} /></div> : <p className="text-sm text-slate-600 dark:text-slate-300">{note || "This account has no sign-in. Add an email later if they need one."}</p>}<div className="flex flex-wrap justify-end gap-3"><button type="button" className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900" onClick={onBack}>Back to users</button>{extraAction && <button type="button" className="px-5 py-2.5 text-sm font-semibold text-primary bg-primary/10 rounded-lg hover:bg-primary/20" onClick={extraAction.onClick}>{extraAction.label}</button>}<button type="button" className="px-5 py-2.5 text-sm font-semibold bg-primary text-white rounded-lg hover:opacity-90" onClick={onAnother}>Add another</button></div></div>;

export const CbComponent = ({
  saving,
  editing,
  onCancel,
  label
}) => <div className="flex justify-end gap-3 pt-2"><button type="button" className="px-6 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900" onClick={onCancel}>Cancel</button><button type="submit" disabled={saving} className="px-8 py-2.5 text-sm font-semibold bg-primary text-white rounded-lg shadow-lg shadow-primary/20 hover:opacity-90 disabled:opacity-60 transition-all">{saving ? "Saving..." : editing ? "Save changes" : label}</button></div>;

export const PERMISSION_KEYS = ["dashboard_full", "see_users", "edit_users", "see_classes", "edit_classes", "edit_class_teacher", "move_students", "see_subjects", "edit_allocations", "manage_subjects", "see_academic", "edit_academic", "enter_marks", "edit_calendar", "see_finance", "edit_finance", "see_settings", "comment_reports", "post_announcements"];

export const Lo = a => Object.fromEntries(PERMISSION_KEYS.map(n => [n, a]));

export const H_ = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null")?.role || "";
  } catch {
    return "";
  }
};

export const PermissionsContext = React.createContext({
  loading: false,
  isAdmin: true,
  scope: "ALL",
  teacherRoles: [],
  can: Lo(true),
  classes: []
});

export const usePermissions = () => React.useContext(PermissionsContext);

export const PermissionsProvider = ({
  children
}) => {
  const n = H_() === "TEACHER";
  const [value, o] = React.useState(n ? {
    loading: true,
    isAdmin: false,
    scope: "OWN",
    teacherRoles: [],
    can: Lo(false),
    classes: []
  } : {
    loading: false,
    isAdmin: true,
    scope: "ALL",
    teacherRoles: [],
    can: Lo(true),
    classes: []
  });
  React.useEffect(() => {
    if (n) {
      axios.get(`${API_BASE_URL}/api/teacher/me/access`, {
        headers: authHeaders()
      }).then(c => o({
        loading: false,
        isAdmin: false,
        scope: c.data.scope,
        teacherRoles: c.data.teacher_roles || [],
        can: {
          ...Lo(false),
          ...c.data.can
        },
        classes: c.data.classes || []
      })).catch(() => o(c => ({
        ...c,
        loading: false
      })));
    }
  }, [n]);
  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>;
};

export const RequirePermission = ({
  need,
  children
}) => {
  const r = usePermissions();
  return r.loading ? <div className="p-8 text-sm text-slate-500">Loading...</div> : (Array.isArray(need) ? need : [need]).some(c => r.can[c]) ? <>{children}</> : <Navigate to="/admin-dashboard" replace={true} />;
};

export const ub = a => {
  if (a.isAdmin) {
    return "Admin";
  }
  const n = {
    HEAD_TEACHER: "Head teacher",
    ACADEMIC: "Academic",
    DISCIPLINE: "Discipline",
    CLASS_TEACHER: "Class teacher"
  };
  const r = a.teacherRoles.map(o => n[o]).filter(Boolean);
  return r.length ? r.join(" · ") : "Teacher";
};

export const mb = (a, n) => a.can.edit_academic || a.classes.some(r => r.id === n.class_level_id && r.subjects.some(o => o.subject_id === n.subject_id && (!o.sub_class_level_id || o.sub_class_level_id === n.sub_class_level_id)));

export const Cs = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const zs = () => ({
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`
});

export const ChatContext = React.createContext(null);

export const useChat = () => React.useContext(ChatContext);

export const Lu = (a, n) => {
  const r = new Map(a.map(o => [o.id, o]));
  n.forEach(o => r.set(o.id, o));
  return [...r.values()].sort((o, c) => new Date(o.created_at).getTime() - new Date(c.created_at).getTime());
};

export const A0 = a => [...a].sort((n, r) => new Date(r.last_message_at).getTime() - new Date(n.last_message_at).getTime());

export const ChatProvider = ({
  children
}) => {
  const n = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null")?.id || "";
    } catch {
      return "";
    }
  })();
  const [r, o] = React.useState([]);
  const [c, m] = React.useState(false);
  const [h, x] = React.useState(false);
  const [p, g] = React.useState(null);
  const [y, b] = React.useState({});
  const [j, C] = React.useState({});
  const [N, w] = React.useState({});
  const [_, T] = React.useState({});
  const [k, O] = React.useState({});
  const [B, S] = React.useState({});
  const M = React.useRef(null);
  const V = React.useRef(null);
  const ee = React.useRef(0);
  const le = React.useRef({});
  M.current = p;
  const U = React.useCallback(L => o(Y => A0([...Y.filter(Z => Z.id !== L.id), L])), []);
  const X = React.useCallback(L => {
    o(Y => Y.map(Z => Z.id === L ? {
      ...Z,
      unread: 0,
      unread_mentions: 0
    } : Z));
    axios.post(`${Cs}/api/chat/conversations/${L}/read`, {}, {
      headers: zs()
    }).catch(() => {});
  }, []);
  const P = React.useCallback(async () => {
    const L = await axios.get(`${Cs}/api/chat/conversations`, {
      headers: zs()
    });
    o(A0(L.data.conversations));
    m(true);
  }, []);
  React.useEffect(() => {
    P().catch(() => m(true));
    const L = _r(Cs, {
      auth: {
        token: localStorage.getItem("token") || ""
      },
      transports: ["websocket", "polling"]
    });
    V.current = L;
    L.on("connect", () => {
      x(true);
      P().catch(() => {});
    });
    L.on("disconnect", () => x(false));
    L.on("chat:message", ({
      message,
      conversation
    }) => {
      const ue = M.current === message.conversation_id && document.visibilityState === "visible";
      U(ue ? {
        ...conversation,
        unread: 0,
        unread_mentions: 0
      } : conversation);
      b(pe => pe[message.conversation_id] ? {
        ...pe,
        [message.conversation_id]: Lu(pe[message.conversation_id], [message])
      } : pe);
      if (ue && message.sender_id !== n) {
        X(message.conversation_id);
      }
      w(pe => {
        const ot = {
          ...pe
        };
        delete ot[message.conversation_id];
        return ot;
      });
    });
    L.on("chat:update", ({
      conversation
    }) => U(conversation));
    L.on("chat:read", ({
      conversation_id
    }) => o(Z => Z.map(ue => ue.id === conversation_id ? {
      ...ue,
      unread: 0,
      unread_mentions: 0
    } : ue)));
    L.on("chat:removed", ({
      conversation_id
    }) => {
      o(Z => Z.filter(ue => ue.id !== conversation_id));
      b(Z => {
        const ue = {
          ...Z
        };
        delete ue[conversation_id];
        return ue;
      });
      if (M.current === conversation_id) {
        g(null);
      }
    });
    L.on("chat:receipt", Y => O(Z => {
      const ue = Z[Y.conversation_id]?.[Y.user_id] || {
        delivered: null,
        read: null
      };
      return {
        ...Z,
        [Y.conversation_id]: {
          ...(Z[Y.conversation_id] || {}),
          [Y.user_id]: {
            delivered: Y.delivered_at || ue.delivered,
            read: Y.read_at || ue.read
          }
        }
      };
    }));
    L.on("chat:deleted", ({
      message
    }) => b(Z => Z[message.conversation_id] ? {
      ...Z,
      [message.conversation_id]: Z[message.conversation_id].map(ue => ue.id === message.id ? message : ue)
    } : Z));
    L.on("chat:presence:init", ({
      online
    }) => S(Object.fromEntries(online.map(Z => [Z, true]))));
    L.on("chat:presence", ({
      user_id,
      online
    }) => S(ue => ({
      ...ue,
      [user_id]: online
    })));
    L.on("chat:typing", ({
      conversation_id,
      user_id
    }) => {
      w(ue => ({
        ...ue,
        [conversation_id]: user_id
      }));
      window.clearTimeout(le.current[conversation_id]);
      le.current[conversation_id] = window.setTimeout(() => w(ue => {
        const pe = {
          ...ue
        };
        delete pe[conversation_id];
        return pe;
      }), 3e3);
    });
    return () => {
      L.disconnect();
      V.current = null;
    };
  }, []);
  const A = React.useCallback(async (L, Y) => {
    const Z = await axios.get(`${Cs}/api/chat/conversations/${L}/messages`, {
      headers: zs(),
      params: Y ? {
        before: Y
      } : {}
    });
    b(ue => ({
      ...ue,
      [L]: Lu(ue[L] || [], Z.data.messages)
    }));
    C(ue => ({
      ...ue,
      [L]: Z.data.has_more
    }));
  }, []);
  const z = React.useCallback(async L => {
    const Z = (await axios.get(`${Cs}/api/chat/conversations/${L}`, {
      headers: zs()
    })).data.members;
    T(ue => ({
      ...ue,
      [L]: Z.map(pe => ({
        user_id: pe.user_id,
        name: pe.name
      }))
    }));
    O(ue => ({
      ...ue,
      [L]: Object.fromEntries(Z.map(pe => [pe.user_id, {
        delivered: pe.delivered_at,
        read: pe.read_at
      }]))
    }));
    S(ue => ({
      ...ue,
      ...Object.fromEntries(Z.map(pe => [pe.user_id, pe.online]))
    }));
  }, []);
  const R = React.useCallback(L => {
    g(L);
    if (L) {
      z(L).catch(() => {});
      A(L).then(() => X(L)).catch(() => {});
    }
  }, [A, X, z]);
  const $ = React.useCallback(async L => {
    const Y = (y[L] || [])[0];
    if (Y) {
      await A(L, Y.created_at);
    }
  }, [y, A]);
  const q = React.useCallback(async (L, Y, Z, ue, pe, ot) => {
    let Dt = {
      body: Y,
      mentions: pe || [],
      ...(ot ? {
        reply_to_id: ot
      } : {})
    };
    if (Z) {
      Dt = new FormData();
      Dt.append("body", Y);
      Dt.append("mentions", JSON.stringify(pe || []));
      if (ot) {
        Dt.append("reply_to_id", ot);
      }
      Dt.append("file", Z);
    }
    const qa = await axios.post(`${Cs}/api/chat/conversations/${L}/messages`, Dt, {
      headers: zs(),
      onUploadProgress: Ns => {
        if (Z && Ns.total && ue) {
          ue(Math.round(Ns.loaded / Ns.total * 100));
        }
      }
    });
    b(Ns => ({
      ...Ns,
      [L]: Lu(Ns[L] || [], [qa.data.message])
    }));
  }, []);
  const Q = React.useCallback(L => {
    if (!(Date.now() - ee.current < 2e3)) {
      ee.current = Date.now();
      V.current?.emit("chat:typing", {
        conversation_id: L
      });
    }
  }, []);
  const he = React.useCallback(async L => {
    const Y = await axios.post(`${Cs}/api/chat/conversations/direct`, {
      user_id: L
    }, {
      headers: zs()
    });
    U(Y.data.conversation);
    return Y.data.conversation.id;
  }, [U]);
  const ge = React.useCallback(async (L, Y) => {
    const Z = await axios.post(`${Cs}/api/chat/conversations/group`, {
      title: L,
      member_ids: Y
    }, {
      headers: zs()
    });
    U(Z.data.conversation);
    return Z.data.conversation.id;
  }, [U]);
  const H = React.useCallback(async L => {
    await axios.delete(`${Cs}/api/chat/conversations/${L}/members/${n}`, {
      headers: zs()
    });
    o(Y => Y.filter(Z => Z.id !== L));
    g(null);
  }, [n]);
  const te = React.useCallback(async L => {
    await axios.delete(`${Cs}/api/chat/conversations/${L}`, {
      headers: zs()
    });
    o(Y => Y.filter(Z => Z.id !== L));
    b(Y => {
      const Z = {
        ...Y
      };
      delete Z[L];
      return Z;
    });
    g(Y => Y === L ? null : Y);
  }, []);
  const I = React.useCallback(async (L, Y, Z) => {
    const ue = await axios.delete(`${Cs}/api/chat/messages/${Y}`, {
      headers: zs(),
      params: {
        scope: Z
      }
    });
    b(pe => ({
      ...pe,
      [L]: (pe[L] || []).flatMap(ot => ot.id !== Y ? [ot] : Z === "me" ? [] : [ue.data.view])
    }));
  }, []);
  const value = React.useMemo(() => ({
    me: n,
    connected: h,
    loaded: c,
    conversations: r,
    unreadTotal: r.reduce((L, Y) => L + Y.unread, 0),
    activeId: p,
    messages: y,
    hasMore: j,
    typing: N,
    members: _,
    receipts: k,
    online: B,
    open: R,
    loadOlder: $,
    send: q,
    sendTyping: Q,
    startDirect: he,
    createGroup: ge,
    refresh: P,
    leave: H,
    remove: te,
    removeMessage: I
  }), [n, h, c, r, p, y, j, N, _, k, B, R, $, q, Q, he, ge, P, H, te, I]);
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const DS = [{
  to: "/admin-dashboard",
  label: "Dashboard",
  icon: "grid_view",
  end: true
}, {
  to: "/admin-dashboard/users",
  label: "Users",
  icon: "family_restroom",
  need: "see_users"
}, {
  to: "/admin-dashboard/classes",
  label: "Classes",
  icon: "play_lesson",
  need: "see_classes"
}, {
  to: "/admin-dashboard/subject-allocation",
  label: "Subjects",
  icon: "auto_stories",
  need: "see_subjects"
}, {
  to: "/admin-dashboard/academic",
  label: "Academic",
  icon: "grading",
  need: "see_academic"
}, {
  to: "/admin-dashboard/finances",
  label: "Finances",
  icon: "payments",
  need: "see_finance"
}, {
  to: "/admin-dashboard/attendance",
  label: "Attendance",
  icon: "how_to_reg",
  need: "see_academic"
}, {
  to: "/admin-dashboard/chat",
  label: "Chat",
  icon: "chat",
  chat: true
}, {
  to: "/admin-dashboard/announcements",
  label: "Announcements",
  icon: "campaign"
}, {
  to: "/admin-dashboard/calendar",
  label: "Calendar",
  icon: "calendar_month",
  need: "see_academic"
}, {
  to: "/admin-dashboard/settings",
  label: "Settings",
  icon: "settings",
  need: "see_settings"
}];

export const LS = ({
  isOpen,
  onClose
}) => {
  const r = useNavigate();
  const o = usePermissions();
  const c = useChat()?.unreadTotal || 0;
  const m = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null") || {};
    } catch {
      return {};
    }
  })();
  const h = [m.first_name, m.last_name].filter(Boolean).join(" ") || m.username || m.email || "User";
  const x = ub(o);
  const p = [m.first_name, m.last_name].filter(Boolean).map(y => y[0]).join("").toUpperCase() || h[0]?.toUpperCase() || "U";
  const g = () => {
    localStorage.clear();
    r("/login");
  };
  return <><div className={`fixed inset-0 bg-black/30 z-30 lg:hidden transition-opacity duration-200 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`} onClick={onClose} aria-hidden={!isOpen} /><aside className={`fixed lg:static top-0 left-0 h-full w-64 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-4 z-40 transform transition-transform duration-200
        ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`} aria-label="Sidebar"><div className="flex flex-col gap-6"><div className="flex items-center gap-3 px-2"><div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center text-white"><span className="material-symbols-outlined text-2xl">school</span></div><div className="flex flex-col"><h1 className="text-slate-900 dark:text-white text-base font-bold leading-tight">MYSCHOOL</h1><p className="text-slate-500 dark:text-slate-400 text-xs font-normal">{o.isAdmin ? "Admin Portal" : "Teacher Portal"}</p></div></div><nav className="flex flex-col gap-1">{DS.filter(y => !y.need || o.can[y.need]).map(y => <NavLink className={({
            isActive
          }) => ["flex items-center gap-3 px-3 py-2 rounded-lg transition-colors", isActive ? "bg-primary text-white" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"].join(" ")} to={y.to} end={y.end} key={y.to}><span className="material-symbols-outlined text-xl">{y.icon}</span><p className="text-sm font-medium flex-1">{y.label}</p>{y.chat && c > 0 && <span className="bg-[#25d366] text-white text-xs rounded-full px-1.5 min-w-[20px] h-5 flex items-center justify-center">{c}</span>}</NavLink>)}</nav></div><div className="flex items-center gap-3 px-3 py-3 border-t border-slate-100 dark:border-slate-800 mt-4"><NavLink to="/admin-dashboard/profile" onClick={onClose} title="Edit my profile" className="flex items-center gap-3 flex-1 min-w-0 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 -m-1 p-1"><div className="h-10 w-10 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">{p}</div><div className="flex flex-col flex-1 min-w-0"><p className="text-slate-900 dark:text-white text-sm font-medium truncate">{h}</p><p className="text-slate-500 dark:text-slate-400 text-xs truncate">{x}</p></div></NavLink><button title="Log out" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" onClick={g}><span className="material-symbols-outlined text-xl">logout</span></button></div></aside></>;
};

export const Mu = {
  DEMO: {
    label: "Demo",
    icon: "science",
    cls: "bg-blue-50 text-blue-700 border-blue-200"
  },
  ACTIVE: {
    label: "Active",
    icon: "check_circle",
    cls: "bg-green-50 text-green-700 border-green-200"
  },
  INACTIVE: {
    label: "Inactive",
    icon: "block",
    cls: "bg-amber-50 text-amber-700 border-amber-200"
  }
};

export const MS = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null")?.school || null;
  } catch {
    return null;
  }
};

export const Tb = () => {
  const a = MS();
  const [n, r] = React.useState(a && Mu[a.status] ? a.status : null);
  if (React.useEffect(() => {
    if (!a?.id) {
      return;
    }
    const c = localStorage.getItem("token");
    axios.get(`https://api.myschool.co.tz/api/school/${a.id}`, {
      headers: {
        Authorization: c ? `Bearer ${c}` : ""
      }
    }).then(m => {
      const h = m.data?.school?.status;
      if (Mu[h]) {
        r(h);
      }
    }).catch(() => {});
  }, []), !n) {
    return null;
  }
  const o = Mu[n];
  return <span title={`Your school's account status: ${o.label}`} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${o.cls}`}><span className="material-symbols-outlined text-[14px]">{o.icon}</span><span className="hidden sm:inline">School account:</span>{" "}{o.label}</span>;
};

export let dl = null;
export const __set_dl = (v) => (dl = v);

export let O0 = 0;
export const __set_O0 = (v) => (O0 = v);

export const qo = new Set();

export const $S = () => {
  if (!dl) {
    __set_dl(_r(API_BASE_URL, {
      auth: {
        token: localStorage.getItem("token") || ""
      },
      transports: ["websocket", "polling"]
    }));
    dl.on("notification:new", () => qo.forEach(a => a()));
    dl.on("connect", () => qo.forEach(a => a()));
  }
};

export const Ab = a => {
  const n = React.useRef(a);
  n.current = a;
  React.useEffect(() => {
    const r = () => n.current();
    qo.add(r);
    __set_O0(O0 + 1);
    $S();
    return () => {
      qo.delete(r);
      if (__set_O0(O0 - 1) === 0 && dl) {
        dl.disconnect();
        __set_dl(null);
      }
    };
  }, []);
};

export const zS = a => {
  const n = Math.max(0, (Date.now() - new Date(a).getTime()) / 1e3);
  return n < 60 ? "just now" : n < 3600 ? `${Math.floor(n / 60)} min ago` : n < 86400 ? `${Math.floor(n / 3600)} h ago` : new Date(a).toLocaleDateString();
};

export const Ob = ({
  home
}) => {
  const [n, r] = React.useState([]);
  const [o, c] = React.useState(0);
  const [m, h] = React.useState(false);
  const x = React.useRef(null);
  const p = useNavigate();
  const g = React.useCallback(() => {
    axios.get(`${API_BASE_URL}/api/notifications`, {
      headers: authHeaders(),
      params: {
        limit: 20
      }
    }).then(j => {
      r(j.data.notifications || []);
      c(j.data.unread || 0);
    }).catch(() => {});
  }, []);
  React.useEffect(() => {
    g();
    const j = setInterval(g, 6e4);
    return () => clearInterval(j);
  }, [g]);
  Ab(g);
  React.useEffect(() => {
    if (!m) {
      return;
    }
    const j = C => {
      if (x.current && !x.current.contains(C.target)) {
        h(false);
      }
    };
    document.addEventListener("mousedown", j);
    return () => document.removeEventListener("mousedown", j);
  }, [m]);
  const y = () => axios.post(`${API_BASE_URL}/api/notifications/read`, {
    all: true
  }, {
    headers: authHeaders()
  }).then(g).catch(() => {});
  const b = j => {
    if (!j.read) {
      axios.post(`${API_BASE_URL}/api/notifications/read`, {
        ids: [j.id]
      }, {
        headers: authHeaders()
      }).then(g).catch(() => {});
    }
    h(false);
    p(j.type === "ANNOUNCEMENT" ? `${home}/announcements` : `${home}/calendar`);
  };
  return <div className="relative" ref={x}><button onClick={() => {
      h(j => !j);
      if (!m) {
        g();
      }
    }} className="relative p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors" aria-label="Notifications"><span className="material-symbols-outlined">notifications</span>{o > 0 && <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-slate-900">{o > 99 ? "99+" : o}</span>}</button>{m && <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl z-50"><div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800"><p className="font-bold text-sm text-slate-900 dark:text-white">Notifications</p>{o > 0 && <button onClick={y} className="text-xs text-primary font-semibold">Mark all read</button>}</div><div className="max-h-96 overflow-y-auto">{n.length === 0 ? <p className="p-6 text-sm text-center text-slate-500">Nothing yet.</p> : n.map(j => <button onClick={() => b(j)} className={`w-full text-left px-4 py-3 flex gap-3 border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 ${j.read ? "" : "bg-primary/5"}`} key={j.id}><span className={`material-symbols-outlined text-xl mt-0.5 ${j.type === "ANNOUNCEMENT" ? "text-primary" : "text-amber-500"}`}>{j.type === "ANNOUNCEMENT" ? "campaign" : "event"}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-900 dark:text-white truncate">{j.title}</span>{j.body && <span className="block text-xs text-slate-500 line-clamp-2">{j.body}</span>}<span className="block text-[11px] text-slate-400 mt-0.5">{zS(j.created_at)}</span></span>{!j.read && <span className="mt-2 size-2 rounded-full bg-primary flex-shrink-0" />}</button>)}</div></div>}</div>;
};

export const BS = ({
  onMenuClick
}) => {
  const n = JSON.parse(localStorage.getItem("user") || "{}").school;
  return <><header className="h-16 flex items-center justify-between px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex-shrink-0"><div className="flex items-center gap-4"><button className="lg:hidden p-2 rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary" onClick={onMenuClick} aria-label="Open sidebar menu"><span className="material-symbols-outlined text-2xl">menu</span></button><h2 className="text-slate-900 dark:text-white text-xl font-bold tracking-tight uppercase">{n?.school_name}</h2></div><div className="flex items-center gap-4"><Tb /><div className="hidden md:flex relative group"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary"><span className="material-symbols-outlined text-xl">search</span></div><input className="block w-64 pl-10 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg leading-5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition-all" placeholder="Search students, staff..." type="text" /></div><Ob home="/admin-dashboard" /></div></header></>;
};

export const US = ({
  children
}) => <ChatProvider>{children}</ChatProvider>;

export const AdminDashboardLayout = () => {
  const [isOpen, n] = React.useState(false);
  return <PermissionsProvider><US><div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 antialiased overflow-hidden"><div className="flex h-screen w-full overflow-hidden"><LS isOpen={isOpen} onClose={() => n(false)} /><main className="flex-1 flex flex-col h-full overflow-hidden bg-background-light dark:bg-background-dark relative"><BS onMenuClick={() => n(r => !r)} /><Outlet /></main></div></div></US></PermissionsProvider>;
};
