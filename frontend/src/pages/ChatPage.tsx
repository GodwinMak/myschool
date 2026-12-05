// @ts-nocheck
import * as React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ToastContainer } from "react-toastify";
import { useChat } from "./AdminDashboardLayout";

export const Sr = import.meta.env.VITE_API_URL ?? "https://api.myschool.co.tz";

export const kr = () => ({
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`
});

export const Ha = (a, n) => a?.response?.data?.message || n;

export const sc = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null")?.role || "";
  } catch {
    return "";
  }
};

export const Y0 = () => sc() === "TEACHER";

export const A2 = () => ["TEACHER", "ADMIN"].includes(sc());

export const fs = {
  bg: "bg-[#efeae2] dark:bg-[#0b141a]",
  mine: "bg-[#d9fdd3] dark:bg-[#005c4b]",
  theirs: "bg-white dark:bg-[#202c33]",
  green: "bg-[#25d366]",
  head: "bg-[#f0f2f5] dark:bg-[#202c33]"
};

export const F0 = ["bg-rose-500", "bg-orange-500", "bg-amber-500", "bg-emerald-600", "bg-teal-600", "bg-sky-600", "bg-indigo-500", "bg-purple-500", "bg-pink-500"];

export const O2 = a => F0[[...a].reduce((n, r) => n + r.charCodeAt(0), 0) % F0.length];

export const R2 = a => a.split(" ").filter(Boolean).slice(0, 2).map(n => n[0]).join("").toUpperCase() || "?";

export const PlComponent = ({
  name,
  group,
  size = 12,
  online
}) => <div className="relative shrink-0"><div className={`h-${size} w-${size} shrink-0 rounded-full ${group ? "bg-slate-400" : O2(name)} text-white flex items-center justify-center font-semibold`} style={{
    height: size * 4,
    width: size * 4
  }}>{group ? <span className="material-symbols-outlined">group</span> : R2(name)}</div>{online && <span title="Online" className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#25d366] border-2 border-white dark:border-[#111b21]" />}</div>;

export const $b = a => new Date(a).toLocaleTimeString([], {
  hour: "2-digit",
  minute: "2-digit"
});

export const D2 = a => new Date(a).toDateString();

export const L2 = a => {
  const n = new Date(a);
  const r = new Date();
  const o = new Date(Date.now() - 864e5);
  return n.toDateString() === r.toDateString() ? "Today" : n.toDateString() === o.toDateString() ? "Yesterday" : n.toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: n.getFullYear() === r.getFullYear() ? undefined : "numeric"
  });
};

export const M2 = a => {
  const n = new Date(a);
  return n.toDateString() === new Date().toDateString() ? $b(a) : n.toDateString() === new Date(Date.now() - 864e5).toDateString() ? "Yesterday" : n.toLocaleDateString([], {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit"
  });
};

export const Lm = ({
  title,
  onClose,
  children,
  footer
}) => <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onMouseDown={c => c.target === c.currentTarget && onClose()}><div className="bg-white dark:bg-[#111b21] rounded-xl shadow-xl w-full max-w-md max-h-[85vh] flex flex-col"><div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-700"><button onClick={onClose} className="text-slate-500"><span className="material-symbols-outlined">close</span></button><h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3></div><div className="flex-1 overflow-y-auto">{children}</div>{footer && <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700">{footer}</div>}</div></div>;

export const Mm = ({
  value,
  onChange,
  placeholder
}) => <div className="p-2"><div className="flex items-center gap-2 rounded-lg bg-[#f0f2f5] dark:bg-[#202c33] px-3 py-2"><span className="material-symbols-outlined text-slate-400 text-xl">search</span><input value={value} onChange={o => onChange(o.target.value)} placeholder={placeholder} className="flex-1 bg-transparent text-sm outline-none text-slate-900 dark:text-slate-100" /></div></div>;

export const zb = () => {
  const [a, n] = React.useState(null);
  React.useEffect(() => {
    axios.get(`${Sr}/api/chat/contacts`, {
      headers: kr()
    }).then(r => n(r.data.contacts)).catch(() => n([]));
  }, []);
  return a;
};

export const $2 = ({
  onClose,
  onPick
}) => {
  const r = zb();
  const [value, onChange] = React.useState("");
  const m = (r || []).filter(h => !value || `${h.name} ${h.subtitle}`.toLowerCase().includes(value.toLowerCase()));
  return <Lm title="New chat" onClose={onClose}><Mm value={value} onChange={onChange} placeholder={sc() === "ADMIN" ? "Search teacher, parent or child" : Y0() ? "Search parent or child" : "Search teacher"} />{r ? m.length === 0 ? <p className="p-4 text-sm text-slate-500">{r.length ? "No match." : Y0() ? "There are no parents you can message yet." : "No teachers are linked to your children yet."}</p> : m.map(h => <button onClick={() => onPick(h.user_id)} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-[#202c33] text-left" key={h.user_id}><PlComponent name={h.name} size={10} /><div className="min-w-0"><p className="text-sm font-medium text-slate-900 dark:text-white truncate">{h.name}</p><p className="text-xs text-slate-500 truncate">{h.subtitle}</p></div></button>) : <p className="p-4 text-sm text-slate-500">Loading...</p>}</Lm>;
};

export const Bb = ({
  title,
  action,
  withTitle,
  exclude,
  onClose,
  onDone
}) => {
  const h = zb();
  const [value, onChange] = React.useState("");
  const [g, y] = React.useState("");
  const [b, j] = React.useState([]);
  const [C, N] = React.useState(false);
  const w = (h || []).filter(S => !(exclude || []).includes(S.user_id));
  const _ = React.useMemo(() => [...new Set(w.flatMap(S => S.classes || []))].sort((S, M) => S.localeCompare(M, undefined, {
    numeric: true
  })), [w]);
  const T = w.filter(S => !value || `${S.name} ${S.subtitle}`.toLowerCase().includes(value.toLowerCase()));
  const k = S => j(M => M.includes(S) ? M.filter(V => V !== S) : [...M, S]);
  const O = S => j(M => [...new Set([...M, ...w.filter(V => (V.classes || []).includes(S)).map(V => V.user_id)])]);
  const B = async () => {
    N(true);
    try {
      await onDone(g, b);
    } catch (S) {
      toast.error(Ha(S, "Could not save"));
      N(false);
    }
  };
  return <Lm title={title} onClose={onClose} footer={<button disabled={C || !b.length || withTitle && g.trim().length < 2} onClick={B} className="w-full rounded-lg bg-[#00a884] text-white py-2.5 font-semibold disabled:opacity-50">{C ? "Please wait..." : `${action} (${b.length})`}</button>}>{withTitle && <div className="p-3 pb-0"><input value={g} onChange={S => y(S.target.value)} maxLength={100} placeholder="Group name" className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#00a884]/40 text-slate-900 dark:text-white" /></div>}<Mm value={value} onChange={onChange} placeholder="Search by name or child" />{_.length > 0 && <div className="px-3 pb-2 flex flex-wrap gap-2">{_.map(S => <button onClick={() => O(S)} className="text-xs px-2.5 py-1 rounded-full border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#202c33]" key={S}>{"+ All "}{S}</button>)}</div>}{h ? T.length === 0 ? <p className="p-4 text-sm text-slate-500">Nobody to show.</p> : T.map(S => <label className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-[#202c33] cursor-pointer" key={S.user_id}><input type="checkbox" checked={b.includes(S.user_id)} onChange={() => k(S.user_id)} className="h-4 w-4 accent-[#00a884]" /><PlComponent name={S.name} size={10} /><div className="min-w-0"><p className="text-sm font-medium text-slate-900 dark:text-white truncate">{S.name}</p><p className="text-xs text-slate-500 truncate">{S.subtitle}</p></div></label>) : <p className="p-4 text-sm text-slate-500">Loading...</p>}</Lm>;
};

export const Z2Component = ({
  conv,
  onClose
}) => {
  const r = useChat();
  const [o, c] = React.useState(null);
  const [m, h] = React.useState(false);
  const x = () => axios.get(`${Sr}/api/chat/conversations/${conv.id}`, {
    headers: kr()
  }).then(b => c(b.data.members)).catch(() => c([]));
  React.useEffect(() => {
    x();
  }, [conv.id, conv.member_count]);
  const p = async b => {
    if (window.confirm(`Remove ${b.name} from the group?`)) {
      try {
        await axios.delete(`${Sr}/api/chat/conversations/${conv.id}/members/${b.user_id}`, {
          headers: kr()
        });
        x();
      } catch (j) {
        toast.error(Ha(j, "Could not remove"));
      }
    }
  };
  const g = async () => {
    if (window.confirm("Delete this group and all its messages for everyone?")) {
      try {
        await r.remove(conv.id);
        onClose();
      } catch (b) {
        toast.error(Ha(b, "Could not delete"));
      }
    }
  };
  const y = async () => {
    if (window.confirm("Leave this group?")) {
      try {
        await r.leave(conv.id);
        onClose();
      } catch (b) {
        toast.error(Ha(b, "Could not leave"));
      }
    }
  };
  return <><Lm title="Group info" onClose={onClose}><div className="flex flex-col items-center py-5 gap-2"><PlComponent name={conv.title} group={true} size={20} /><h3 className="text-lg font-semibold text-slate-900 dark:text-white">{conv.title}</h3><p className="text-sm text-slate-500">{conv.member_count}{" members"}</p></div>{conv.owner && <button onClick={() => h(true)} className="w-full flex items-center gap-3 px-4 py-3 text-[#00a884] font-medium hover:bg-slate-50 dark:hover:bg-[#202c33]"><span className="material-symbols-outlined">person_add</span>Add people</button>}{(o || []).map(b => <div className="flex items-center gap-3 px-4 py-2.5" key={b.user_id}><PlComponent name={b.name} size={10} /><div className="flex-1 min-w-0"><p className="text-sm font-medium text-slate-900 dark:text-white truncate">{b.user_id === r.me ? "You" : b.name}</p><p className="text-xs text-slate-500">{b.role}</p></div>{b.owner ? <span className="text-xs text-[#00a884] border border-[#00a884]/40 rounded px-1.5 py-0.5">Owner</span> : conv.owner && <button title="Remove" onClick={() => p(b)} className="text-slate-400 hover:text-red-500"><span className="material-symbols-outlined text-xl">person_remove</span></button>}</div>)}<div className="border-t border-slate-200 dark:border-slate-700 mt-2">{conv.owner ? <button onClick={g} className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-3"><span className="material-symbols-outlined">delete</span>Delete group</button> : <button onClick={y} className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-3"><span className="material-symbols-outlined">logout</span>Leave group</button>}</div></Lm>{m && <Bb title="Add people" action="Add" exclude={(o || []).map(b => b.user_id)} onClose={() => h(false)} onDone={async (b, j) => {
      await axios.post(`${Sr}/api/chat/conversations/${conv.id}/members`, {
        user_ids: j
      }, {
        headers: kr()
      });
      h(false);
      x();
    }} />}</>;
};

export const B2 = a => a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const U2 = ({
  body,
  mentions,
  me: r
}) => {
  if (!mentions || !mentions.length) {
    return <>{body}</>;
  }
  const o = new Map(mentions.map(m => ["@" + m.name, m.user_id]));
  const c = body.split(new RegExp(`(${[...o.keys()].sort((m, h) => h.length - m.length).map(B2).join("|")})`, "g"));
  return <>{c.map((m, h) => o.has(m) ? <span className={`font-semibold text-[#027eb5] dark:text-[#53bdeb] ${o.get(m) === r ? "bg-[#00a884]/20 rounded px-0.5" : ""}`} key={h}>{m}</span> : <span key={h}>{m}</span>)}</>;
};

export const H2 = 10 * 1024 * 1024;

export const q2 = 25 * 1024 * 1024;

export const Ub = ".jpg,.jpeg,.png,.gif,.webp,.mp4,.mov,.webm,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip";

export const Y2 = Ub.split(",");

export const om = a => a < 1024 ? `${a} B` : a < 1048576 ? `${Math.round(a / 1024)} KB` : `${(a / 1048576).toFixed(1)} MB`;

export const ac = a => a.includes(".") ? "." + a.split(".").pop().toLowerCase() : "";

export const cm = a => ({
  ".pdf": ["picture_as_pdf", "#e53935"],
  ".doc": ["description", "#1e88e5"],
  ".docx": ["description", "#1e88e5"],
  ".xls": ["table_chart", "#43a047"],
  ".xlsx": ["table_chart", "#43a047"],
  ".csv": ["table_chart", "#43a047"],
  ".ppt": ["slideshow", "#fb8c00"],
  ".pptx": ["slideshow", "#fb8c00"],
  ".zip": ["folder_zip", "#8e24aa"],
  ".mp4": ["videocam", "#00a884"],
  ".mov": ["videocam", "#00a884"],
  ".webm": ["videocam", "#00a884"]
})[ac(a)] || ["draft", "#78909c"];

export const P0 = a => [".mp4", ".mov", ".webm"].includes(ac(a));

export const F2 = a => Y2.includes(ac(a.name)) ? a.size > (P0(a.name) ? q2 : H2) ? P0(a.name) ? "The video is too large (at most 25 MB)." : "The file is too large (at most 10 MB)." : a.size === 0 ? "The file is empty." : "" : "This kind of file cannot be sent. You can send photos, videos, PDF, Word, Excel, PowerPoint, text, CSV and ZIP files.";

export const dm = new Map();

export const $m = async (a, n = false) => {
  const r = a + (n ? ":d" : "");
  const o = dm.get(r);
  if (o) {
    return o;
  }
  const c = await axios.get(`${Sr}/api/chat/messages/${a}/file`, {
    headers: kr(),
    responseType: "blob",
    params: n ? {
      download: 1
    } : {}
  });
  const m = URL.createObjectURL(c.data);
  dm.set(r, m);
  return m;
};

export const um = async (a, n) => {
  try {
    const r = await $m(a, true);
    const o = document.createElement("a");
    o.href = r;
    o.download = n;
    document.body.appendChild(o);
    o.click();
    o.remove();
  } catch {
    toast.error("Could not download the file");
  }
};

export const P2 = ({
  msgId,
  file,
  onClose
}) => {
  const [o, c] = React.useState("");
  const [m, h] = React.useState(false);
  React.useEffect(() => {
    $m(msgId).then(c).catch(() => h(true));
  }, [msgId]);
  React.useEffect(() => {
    const x = p => p.key === "Escape" && onClose();
    window.addEventListener("keydown", x);
    return () => window.removeEventListener("keydown", x);
  }, [onClose]);
  return <div className="fixed inset-0 z-[60] bg-black/90 flex flex-col" onClick={onClose}><div className="flex items-center justify-between px-4 py-3 text-white" onClick={x => x.stopPropagation()}><p className="truncate text-sm">{file.name}</p><div className="flex gap-3"><button title="Download" onClick={() => um(msgId, file.name)}><span className="material-symbols-outlined">download</span></button><button title="Close" onClick={onClose}><span className="material-symbols-outlined">close</span></button></div></div><div className="flex-1 flex items-center justify-center p-4 min-h-0" onClick={x => x.stopPropagation()}>{o ? <video src={o} controls={true} autoPlay={true} playsInline={true} className="max-w-full max-h-full rounded" /> : <p className="text-white text-sm">{m ? "Video not available" : "Loading video..."}</p>}</div></div>;
};

export const G2 = ({
  r: a,
  mine,
  me: r,
  onJump
}) => <button onClick={() => !a.deleted && onJump(a.id)} className={`block w-full text-left rounded-md border-l-4 border-[#06a77d] px-2 py-1 mb-1 ${mine ? "bg-black/10" : "bg-black/5 dark:bg-white/10"}`}><p className="text-xs font-semibold" style={{
    color: "#06a77d"
  }}>{a.sender_id === r ? "You" : a.sender_name}</p><p className="text-xs text-slate-600 dark:text-slate-300 truncate max-w-[260px]">{a.deleted ? "🚫 This message was deleted" : <>{a.file_kind === "image" ? "📷 " : a.file_kind === "video" ? "🎥 " : a.file_kind ? "📎 " : ""}{a.body || (a.file_kind === "image" ? "Photo" : a.file_kind === "video" ? "Video" : a.file_name || "")}</>}</p></button>;

export const V2 = ({
  msgId,
  file
}) => {
  const [r, o] = React.useState(dm.get(msgId) || "");
  const [c, m] = React.useState(false);
  const [h, x] = React.useState(false);
  if (React.useEffect(() => {
    if (!(file.kind !== "image" || r)) {
      $m(msgId).then(o).catch(() => x(true));
    }
  }, [msgId, file.kind, r]), file.kind === "video") {
    return <><button onClick={() => m(true)} title="Play video" className="relative block rounded-md overflow-hidden mb-1 bg-slate-800 w-[240px] h-[150px] text-white"><span className="absolute inset-0 flex items-center justify-center"><span className="h-14 w-14 rounded-full bg-black/55 flex items-center justify-center"><span className="material-symbols-outlined text-4xl">play_arrow</span></span></span><span className="absolute bottom-1 left-2 right-2 flex items-center gap-1 text-xs"><span className="material-symbols-outlined text-[16px]">videocam</span><span className="truncate">{file.name}</span><span className="ml-auto shrink-0">{om(file.size)}</span></span></button>{c && <P2 msgId={msgId} file={file} onClose={() => m(false)} />}</>;
  }
  if (file.kind === "image") {
    return <><button onClick={() => r && m(true)} className="block rounded-md overflow-hidden mb-1 bg-black/5 dark:bg-white/5" style={{
        minWidth: 160,
        minHeight: 100
      }}>{r ? <img src={r} alt={file.name} className="block max-w-[260px] max-h-[300px] object-cover" /> : <div className="h-[140px] w-[200px] flex items-center justify-center text-xs text-slate-500">{h ? "Image not available" : "Loading..."}</div>}</button>{c && <div className="fixed inset-0 z-[60] bg-black/85 flex flex-col" onClick={() => m(false)}><div className="flex items-center justify-between px-4 py-3 text-white" onClick={y => y.stopPropagation()}><p className="truncate text-sm">{file.name}</p><div className="flex gap-3"><button title="Download" onClick={() => um(msgId, file.name)}><span className="material-symbols-outlined">download</span></button><button title="Close" onClick={() => m(false)}><span className="material-symbols-outlined">close</span></button></div></div><div className="flex-1 flex items-center justify-center p-4 min-h-0"><img src={r} alt={file.name} className="max-w-full max-h-full object-contain" onClick={y => y.stopPropagation()} /></div></div>}</>;
  }
  const [p, g] = cm(file.name);
  return <button onClick={() => um(msgId, file.name)} className="flex items-center gap-3 w-full min-w-[220px] rounded-md bg-black/5 dark:bg-white/10 p-2.5 mb-1 text-left hover:bg-black/10"><span className="material-symbols-outlined text-3xl shrink-0 w-8 overflow-hidden" style={{
      color: g
    }}>{p}</span><div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{file.name}</p><p className="text-xs text-slate-500">{om(file.size)}{" · "}{ac(file.name).slice(1).toUpperCase()}</p></div><span className="material-symbols-outlined text-slate-500">download</span></button>;
};

export const X2 = a => a.type === "DIRECT" ? "Delete this chat? It is removed for you only; the other person keeps their copy." : a.owner ? "Delete this group and all its messages for everyone?" : "Leave this group? It is removed from your chats.";

export const Hb = async (a, n) => {
  if (window.confirm(X2(n))) {
    try {
      await a.remove(n.id);
    } catch (r) {
      toast.error(Ha(r, "Could not delete the chat"));
    }
  }
};

export const K2 = ({
  conv,
  onBack
}) => {
  const r = useChat();
  const o = r.messages[conv.id];
  const [c, m] = React.useState(null);
  const h = async (ce, Me) => {
    if (m(null), !(Me === "all" && !window.confirm("Delete this message for everyone?"))) {
      try {
        await r.removeMessage(conv.id, ce.id, Me);
      } catch (Fe) {
        toast.error(Ha(Fe, "Could not delete the message"));
      }
    }
  };
  const [x, p] = React.useState(null);
  const [g, y] = React.useState("");
  const [b, j] = React.useState("");
  const [C, N] = React.useState(false);
  const [w, _] = React.useState(false);
  const [T, k] = React.useState(null);
  const [O, B] = React.useState("");
  const [S, M] = React.useState(0);
  const [V, ee] = React.useState(false);
  const le = React.useRef(null);
  const U = React.useRef(null);
  const [X, P] = React.useState({});
  const [A, z] = React.useState(null);
  const [R, $] = React.useState(0);
  const q = (r.members[conv.id] || []).filter(ce => ce.user_id !== r.me);
  const Q = A ? q.filter(ce => ce.name.toLowerCase().includes(A.q.toLowerCase())).slice(0, 6) : [];
  const he = React.useRef(null);
  const ge = React.useRef(true);
  const H = React.useRef(0);
  const te = r.typing[conv.id];
  const I = r.receipts[conv.id];
  const D = Object.entries(I || {}).filter(([ce]) => ce !== r.me);
  const L = conv.type === "DIRECT" ? !!(conv.other_user_id && r.online[conv.other_user_id]) : D.filter(([ce]) => r.online[ce]).length;
  const Y = conv.type === "DIRECT" ? L ? "online" : conv.subtitle : L ? `${conv.subtitle} · ${L} online` : conv.subtitle;
  const Z = ce => {
    if (!D.length) {
      return "sent";
    }
    const Me = new Date(ce.created_at).getTime();
    const Fe = bt => D.every(([, Ct]) => Ct[bt] && new Date(Ct[bt]).getTime() >= Me);
    return Fe("read") ? "read" : Fe("delivered") ? "delivered" : "sent";
  };
  React.useLayoutEffect(() => {
    const ce = he.current;
    if (ce) {
      if (ge.current) {
        ce.scrollTop = ce.scrollHeight;
      } else {
        if (H.current) {
          ce.scrollTop += ce.scrollHeight - H.current;
        }
      }
      H.current = 0;
    }
  }, [o?.length, conv.id, te]);
  React.useEffect(() => {
    ge.current = true;
    j("");
    k(null);
    p(null);
    P({});
    z(null);
  }, [conv.id]);
  React.useEffect(() => {
    if (!T || !T.type.startsWith("image/")) {
      return B("");
    }
    const ce = URL.createObjectURL(T);
    B(ce);
    return () => URL.revokeObjectURL(ce);
  }, [T]);
  const ue = (ce, Me) => {
    if (conv.type !== "GROUP") {
      return z(null);
    }
    const Fe = ce.slice(0, Me);
    const bt = Fe.lastIndexOf("@");
    if (bt < 0 || bt > 0 && !/\s/.test(Fe[bt - 1])) {
      return z(null);
    }
    const Ct = Fe.slice(bt + 1);
    if (Ct.length > 25 || Ct.includes(`
`) || (Ct.match(/ /g) || []).length > 1) {
      return z(null);
    }
    z({
      from: bt,
      q: Ct
    });
    $(0);
  };
  const pe = ce => {
    if (!A) {
      return;
    }
    const Me = A.from + 1 + A.q.length;
    const Fe = `${b.slice(0, A.from)}@${ce.name} ${b.slice(Me)}`;
    j(Fe);
    P(Ct => ({
      ...Ct,
      [ce.user_id]: ce.name
    }));
    z(null);
    const bt = A.from + ce.name.length + 2;
    setTimeout(() => {
      U.current?.focus();
      U.current?.setSelectionRange(bt, bt);
    }, 0);
  };
  const ot = ce => {
    if (!ce) {
      return;
    }
    const Me = F2(ce);
    if (Me) {
      return void toast.error(Me);
    }
    k(ce);
  };
  const Dt = ce => {
    m(null);
    p(ce);
    setTimeout(() => U.current?.focus(), 0);
  };
  const onJump = ce => {
    const Me = document.getElementById("msg-" + ce);
    if (!Me) {
      return toast.info("That message is older. Load earlier messages to see it.");
    }
    Me.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
    y(ce);
    setTimeout(() => y(""), 1400);
  };
  const Ns = () => {
    const ce = he.current;
    if (ce) {
      ge.current = ce.scrollHeight - ce.scrollTop - ce.clientHeight < 80;
    }
  };
  const Fs = async () => {
    H.current = he.current?.scrollHeight || 0;
    ge.current = false;
    await r.loadOlder(conv.id);
  };
  const gl = async () => {
    const ce = b.trim();
    if (!(!ce && !T || C)) {
      N(true);
      M(0);
      try {
        ge.current = true;
        const Me = Object.entries(X).filter(([, Fe]) => ce.includes("@" + Fe)).map(([Fe]) => Fe);
        await r.send(conv.id, ce, T, M, Me, x ? x.id : null);
        j("");
        k(null);
        p(null);
        P({});
      } catch (Me) {
        toast.error(Ha(Me, "Message not sent"));
      } finally {
        N(false);
      }
    }
  };
  let bl = "";
  return <div className="flex flex-col h-full min-h-0 relative" onDragOver={ce => {
    if (ce.dataTransfer.types.includes("Files")) {
      ce.preventDefault();
      ee(true);
    }
  }} onDragLeave={ce => {
    if (ce.currentTarget === ce.target) {
      ee(false);
    }
  }} onDrop={ce => {
    ce.preventDefault();
    ee(false);
    ot(ce.dataTransfer.files?.[0]);
  }}>{V && <div className="absolute inset-0 z-20 bg-[#00a884]/15 border-2 border-dashed border-[#00a884] flex items-center justify-center text-[#00a884] font-semibold pointer-events-none">Drop the file to send</div>}<div className={`flex items-center gap-3 px-3 py-2 ${fs.head} border-b border-slate-200 dark:border-slate-700`}><button onClick={onBack} className="md:hidden text-slate-600 dark:text-slate-300"><span className="material-symbols-outlined">arrow_back</span></button><button onClick={() => conv.type === "GROUP" && _(true)} className="flex items-center gap-3 flex-1 min-w-0 text-left"><PlComponent name={conv.title} group={conv.type === "GROUP"} size={10} online={conv.type === "DIRECT" && !!L} /><div className="min-w-0"><p className="font-semibold text-slate-900 dark:text-white truncate">{conv.title}</p><p className="text-xs text-slate-500 truncate">{te ? <span className="text-[#00a884]">typing…</span> : L ? <span className="text-[#00a884]">{Y}</span> : Y}</p></div></button>{conv.type === "GROUP" && <button onClick={() => _(true)} title="Group info" className="text-slate-500"><span className="material-symbols-outlined">info</span></button>}<button onClick={() => Hb(r, conv)} title={conv.type === "DIRECT" ? "Delete chat" : conv.owner ? "Delete group" : "Leave group"} className="text-slate-500 hover:text-red-600"><span className="material-symbols-outlined">delete</span></button></div><div ref={he} onScroll={Ns} className={`flex-1 min-h-0 overflow-y-auto px-3 md:px-12 py-3 ${fs.bg}`}>{r.hasMore[conv.id] && <div className="text-center mb-3"><button onClick={Fs} className="text-xs bg-white/80 dark:bg-[#202c33] text-slate-600 dark:text-slate-300 rounded-full px-3 py-1 shadow-sm">Load earlier messages</button></div>}{o ? o.length === 0 ? <p className="text-center text-sm text-slate-500 mt-6 bg-white/70 dark:bg-[#202c33] rounded-lg px-3 py-2 w-fit mx-auto">No messages yet. Say hello 👋</p> : o.map((ce, Me) => {
        const mine = ce.sender_id === r.me;
        const bt = D2(ce.created_at);
        const Ct = bt !== bl;
        bl = bt;
        const qr = Me > 0 && o[Me - 1].sender_id === ce.sender_id && !Ct;
        return <div key={ce.id}>{Ct && <div className="flex justify-center my-3"><span className="text-xs bg-white/90 dark:bg-[#182229] text-slate-500 dark:text-slate-400 rounded-lg px-3 py-1 shadow-sm">{L2(ce.created_at)}</span></div>}<div id={"msg-" + ce.id} className={`flex ${mine ? "justify-end" : "justify-start"} ${qr ? "mt-0.5" : "mt-2"} ${g === ce.id ? "bg-[#00a884]/25 rounded transition-colors" : ""}`}><div className={`relative group/msg max-w-[85%] md:max-w-[65%] rounded-lg px-2.5 py-1.5 shadow-sm ${mine ? fs.mine : fs.theirs} text-slate-900 dark:text-slate-100`}>{!ce.deleted && <button title="Reply" onClick={() => Dt(ce)} className="absolute top-0.5 right-7 z-10 h-6 w-6 hidden group-hover/msg:flex items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-slate-500"><span className="material-symbols-outlined text-[16px]">reply</span></button>}<button title="Delete" onClick={() => m(c === ce.id ? null : ce.id)} className={`absolute top-0.5 right-0.5 z-10 h-6 w-6 items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-slate-500 ${c === ce.id ? "flex" : "hidden group-hover/msg:flex"}`}><span className="material-symbols-outlined text-[18px]">expand_more</span></button>{c === ce.id && <div className={`absolute top-7 ${mine ? "right-0" : "left-0"} z-30 w-52 rounded-lg bg-white dark:bg-[#233138] shadow-xl border border-slate-200 dark:border-slate-700 py-1 text-sm`}>{!ce.deleted && <button onClick={() => Dt(ce)} className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-[#2a3942] text-slate-800 dark:text-slate-100">Reply</button>}<button onClick={() => h(ce, "me")} className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-[#2a3942] text-slate-800 dark:text-slate-100">Delete for me</button>{mine && !ce.deleted && <button onClick={() => h(ce, "all")} className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-[#2a3942] text-red-600">Delete for everyone</button>}<button onClick={() => m(null)} className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-[#2a3942] text-slate-500">Cancel</button></div>}{!mine && conv.type === "GROUP" && !qr && <p className="text-xs font-semibold mb-0.5" style={{
                color: "#06a77d"
              }}>{ce.sender_name}</p>}{!ce.deleted && ce.reply && <G2 r={ce.reply} mine={mine} me={r.me} onJump={onJump} />}<div className="flex flex-wrap items-end justify-end gap-x-3">{ce.deleted && <p className="text-sm italic text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pr-5"><span className="material-symbols-outlined text-[16px]">block</span>{mine ? "You deleted this message" : "This message was deleted"}</p>}{!ce.deleted && ce.file && <div className="w-full"><V2 msgId={ce.id} file={ce.file} /></div>}{!ce.deleted && ce.body && <p className="text-sm whitespace-pre-wrap break-words min-w-0 max-w-full"><U2 body={ce.body} mentions={ce.mentions} me={r.me} /></p>}<span className="text-[10px] leading-4 text-slate-500 dark:text-slate-400 flex items-center gap-0.5 shrink-0 ml-auto">{$b(ce.created_at)}{mine && !ce.deleted && (() => {
                    const yl = Z(ce);
                    return <span title={yl === "read" ? "Read" : yl === "delivered" ? "Delivered" : "Sent"} className="material-symbols-outlined" style={{
                      fontSize: 15,
                      color: yl === "read" ? "#53bdeb" : "#8696a0"
                    }}>{yl === "sent" ? "done" : "done_all"}</span>;
                  })()}</span></div></div></div></div>;
      }) : <p className="text-center text-sm text-slate-500 mt-6">Loading...</p>}</div>{x && <div className={`px-3 pt-2 ${fs.head} border-t border-slate-200 dark:border-slate-700`}><div className="flex items-center gap-3 rounded-lg bg-white dark:bg-[#2a3942] border-l-4 border-[#06a77d] p-2"><div className="flex-1 min-w-0"><p className="text-xs font-semibold" style={{
            color: "#06a77d"
          }}>{x.sender_id === r.me ? "You" : x.sender_name}</p><p className="text-xs text-slate-600 dark:text-slate-300 truncate">{x.file ? `${x.file.kind === "image" ? "📷 " : x.file.kind === "video" ? "🎥 " : "📎 "}` : ""}{x.body || (x.file ? x.file.kind === "image" ? "Photo" : x.file.kind === "video" ? "Video" : x.file.name : "")}</p></div><button title="Cancel reply" onClick={() => p(null)} className="text-slate-500"><span className="material-symbols-outlined">close</span></button></div></div>}{T && <div className={`px-3 pt-2 ${fs.head} border-t border-slate-200 dark:border-slate-700`}><div className="flex items-center gap-3 rounded-lg bg-white dark:bg-[#2a3942] p-2">{O ? <img src={O} alt="" className="h-14 w-14 rounded object-cover" /> : <span className="material-symbols-outlined text-4xl" style={{
          color: cm(T.name)[1]
        }}>{cm(T.name)[0]}</span>}<div className="flex-1 min-w-0"><p className="text-sm font-medium truncate text-slate-900 dark:text-white">{T.name}</p><p className="text-xs text-slate-500">{om(T.size)}{C ? ` · Sending ${S}%` : " · add a caption below if you like"}</p>{C && <div className="h-1 mt-1 rounded bg-slate-200 dark:bg-slate-600"><div className="h-1 rounded bg-[#00a884]" style={{
              width: `${S}%`
            }} /></div>}</div>{!C && <button title="Remove" onClick={() => k(null)} className="text-slate-500"><span className="material-symbols-outlined">close</span></button>}</div></div>}<div className={`flex items-end gap-2 px-3 py-2 ${fs.head}`}><input ref={le} type="file" accept={Ub} className="hidden" onChange={ce => {
        ot(ce.target.files?.[0]);
        ce.target.value = "";
      }} /><button onClick={() => le.current?.click()} disabled={C} title="Attach a file or photo" className="h-10 w-10 shrink-0 rounded-full text-slate-500 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center disabled:opacity-50"><span className="material-symbols-outlined">attach_file</span></button><div className="flex-1 relative flex min-w-0">{A && Q.length > 0 && <div className="absolute bottom-full mb-2 left-0 w-72 max-h-60 overflow-y-auto rounded-lg bg-white dark:bg-[#233138] shadow-xl border border-slate-200 dark:border-slate-700 z-30">{Q.map((ce, Me) => <button onMouseDown={Fe => {
            Fe.preventDefault();
            pe(ce);
          }} onMouseEnter={() => $(Me)} className={`w-full flex items-center gap-3 px-3 py-2 text-left ${Me === R ? "bg-slate-100 dark:bg-[#2a3942]" : ""}`} key={ce.user_id}><PlComponent name={ce.name} size={8} /><span className="text-sm text-slate-900 dark:text-white truncate">{ce.name}</span></button>)}</div>}<textarea ref={U} value={b} rows={1} maxLength={2e3} placeholder={T ? "Add a caption" : conv.type === "GROUP" ? "Type a message, @ to tag someone" : "Type a message"} onChange={ce => {
          j(ce.target.value);
          ue(ce.target.value, ce.target.selectionStart);
          r.sendTyping(conv.id);
          ce.target.style.height = "auto";
          ce.target.style.height = Math.min(ce.target.scrollHeight, 120) + "px";
        }} onPaste={ce => {
          const Me = [...ce.clipboardData.files][0];
          if (Me) {
            ce.preventDefault();
            ot(Me);
          }
        }} onKeyDown={ce => {
          if (A && Q.length) {
            if (ce.key === "ArrowDown") {
              ce.preventDefault();
              return $(Me => Math.min(Q.length - 1, Me + 1));
            }
            if (ce.key === "ArrowUp") {
              ce.preventDefault();
              return $(Me => Math.max(0, Me - 1));
            }
            if (ce.key === "Enter" || ce.key === "Tab") {
              ce.preventDefault();
              return pe(Q[R] || Q[0]);
            }
            if (ce.key === "Escape") {
              ce.preventDefault();
              return z(null);
            }
          }
          if (ce.key === "Escape" && x) {
            ce.preventDefault();
            return p(null);
          }
          if (ce.key === "Enter" && !ce.shiftKey) {
            ce.preventDefault();
            gl().then(() => {
              const Me = ce.target;
              Me.style.height = "auto";
            });
          }
        }} className="flex-1 resize-none rounded-lg bg-white dark:bg-[#2a3942] px-3 py-2.5 text-sm outline-none text-slate-900 dark:text-slate-100 max-h-[120px]" /></div><button onClick={gl} disabled={!b.trim() && !T || C} title="Send" className="h-10 w-10 rounded-full bg-[#00a884] text-white flex items-center justify-center disabled:opacity-50 shrink-0"><span className="material-symbols-outlined">send</span></button></div>{w && <Z2Component conv={conv} onClose={() => _(false)} />}</div>;
};

export function ChatPage() {
  const a = useChat();
  const [n, r] = React.useState("INBOX");
  const [value, onChange] = React.useState("");
  const [m, h] = React.useState("");
  if (!a) {
    return <div className="p-8 text-sm text-slate-500">Chat is not available.</div>;
  }
  const x = A2();
  const p = a.conversations.filter(C => (n === "INBOX" ? C.type === "DIRECT" : C.type === "GROUP") && (!value || C.title.toLowerCase().includes(value.toLowerCase())));
  const g = C => a.conversations.filter(N => N.type === C).reduce((N, w) => N + w.unread, 0);
  const conv = a.conversations.find(C => C.id === a.activeId) || null;
  const onPick = async C => {
    try {
      const N = await a.startDirect(C);
      h("");
      r("INBOX");
      a.open(N);
    } catch (N) {
      toast.error(Ha(N, "Could not open the chat"));
    }
  };
  const j = C => {
    const N = C.last_message;
    if (!N) {
      return C.subtitle;
    }
    if (N.deleted) {
      return N.sender_id === a.me ? "🚫 You deleted this message" : "🚫 This message was deleted";
    }
    const w = N.file ? `${N.file.kind === "image" ? "📷" : N.file.kind === "video" ? "🎥" : "📎"} ${N.body || (N.file.kind === "image" ? "Photo" : N.file.kind === "video" ? "Video" : N.file.name)}` : N.body;
    return `${N.sender_id === a.me ? "You: " : C.type === "GROUP" ? N.sender_name.split(" ")[0] + ": " : ""}${w}`;
  };
  return <div className="flex-1 min-h-0 flex bg-white dark:bg-[#111b21]"><ToastContainer position="top-right" /><aside className={`${conv ? "hidden md:flex" : "flex"} flex-col w-full md:w-[380px] md:shrink-0 border-r border-slate-200 dark:border-slate-700 min-h-0`}><div className={`flex items-center justify-between px-4 py-3 ${fs.head}`}><h2 className="text-lg font-bold text-slate-900 dark:text-white">Messages</h2><div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">{!a.connected && <span title="Reconnecting..." className="text-xs text-amber-600 mr-2">Connecting…</span>}{x && <button title="New group" onClick={() => h("group")} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"><span className="material-symbols-outlined">group_add</span></button>}<button title="New chat" onClick={() => h("chat")} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10"><span className="material-symbols-outlined">chat</span></button></div></div><Mm value={value} onChange={onChange} placeholder="Search chats" /><div className="flex px-3 gap-2 pb-2">{[["INBOX", "Inbox", g("DIRECT")], ["GROUPS", "Groups", g("GROUP")]].map(([C, N, w]) => <button onClick={() => r(C)} className={`px-4 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 ${n === C ? "bg-[#d9fdd3] dark:bg-[#005c4b] text-[#008069] dark:text-white" : "bg-[#f0f2f5] dark:bg-[#202c33] text-slate-600 dark:text-slate-300"}`} key={C}>{N}{w > 0 && <span className={`${fs.green} text-white text-[10px] rounded-full px-1.5 min-w-[18px] text-center`}>{w}</span>}</button>)}</div><div className="flex-1 overflow-y-auto">{a.loaded ? p.length === 0 ? <div className="p-6 text-center text-sm text-slate-500">{value ? "No chats match." : n === "INBOX" ? "No chats yet." : x ? "No groups yet." : "You are not in any group yet."}{!value && (n === "INBOX" || x) && <div className="mt-3"><button onClick={() => h(n === "INBOX" ? "chat" : "group")} className="text-[#00a884] font-semibold">{n === "INBOX" ? "Start a chat" : "Create a group"}</button></div>}</div> : p.map(C => <div className="relative group" key={C.id}><button onClick={() => a.open(C.id)} className={`w-full flex items-center gap-3 px-3 py-3 text-left border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#202c33] ${C.id === a.activeId ? "bg-[#f0f2f5] dark:bg-[#2a3942]" : ""}`}><PlComponent name={C.title} group={C.type === "GROUP"} online={!!(C.other_user_id && a.online[C.other_user_id])} /><div className="flex-1 min-w-0"><div className="flex items-center justify-between gap-2"><p className="font-medium text-slate-900 dark:text-white truncate">{C.title}</p><span className={`text-xs shrink-0 ${C.unread ? "text-[#00a884] font-semibold" : "text-slate-500"}`}>{C.last_message ? M2(C.last_message_at) : ""}</span></div><div className="flex items-center justify-between gap-2"><p className="text-sm text-slate-500 truncate">{a.typing[C.id] ? <span className="text-[#00a884]">typing…</span> : j(C)}</p><span className="flex items-center gap-1 shrink-0">{!!C.unread_mentions && <span title="You were tagged" className={`${fs.green} text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold`}>@</span>}{C.unread > 0 && <span className={`${fs.green} text-white text-xs rounded-full px-1.5 min-w-[20px] h-5 flex items-center justify-center`}>{C.unread}</span>}</span></div></div></button><button title="Delete chat" onClick={() => Hb(a, C)} className="hidden group-hover:flex absolute right-2 bottom-1.5 h-7 w-7 items-center justify-center rounded-full bg-white/90 dark:bg-[#202c33] text-slate-500 hover:text-red-600 shadow-sm"><span className="material-symbols-outlined text-[18px]">delete</span></button></div>) : <p className="p-4 text-sm text-slate-500">Loading...</p>}</div></aside><section className={`${conv ? "flex" : "hidden md:flex"} flex-1 min-w-0 min-h-0 flex-col`}>{conv ? <K2 conv={conv} onBack={() => a.open(null)} key={conv.id} /> : <div className={`flex-1 flex flex-col items-center justify-center text-center px-8 ${fs.bg}`}><span className="material-symbols-outlined text-6xl text-slate-400">forum</span><h3 className="mt-3 text-xl font-semibold text-slate-700 dark:text-slate-200">Teachers and parents, in one place</h3><p className="mt-1 text-sm text-slate-500 max-w-sm">{"Pick a chat on the left or start a new one. "}{sc() === "ADMIN" ? "You can message every teacher and parent of the school." : x ? "You can only message parents of the students you can see." : "You can message the teachers of your children."}</p></div>}</section>{m === "chat" && <$2 onClose={() => h("")} onPick={onPick} />}{m === "group" && <Bb title="New group" action="Create group" withTitle={true} onClose={() => h("")} onDone={async (C, N) => {
      const w = await a.createGroup(C, N);
      h("");
      r("GROUPS");
      a.open(w);
    }} />}</div>;
}
