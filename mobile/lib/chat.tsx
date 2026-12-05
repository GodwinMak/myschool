import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { io, Socket } from 'socket.io-client';
import { api, BASE_URL, getToken } from './api';
import { useAuth } from './auth';

export interface Conversation {
  id: string; type: 'DIRECT' | 'GROUP'; title: string; owner?: boolean;
  unread: number; unread_mentions?: number; last_message_at?: string;
  last_message?: { sender_id: string; body?: string; file?: { name: string } | null; deleted?: boolean } | null;
  [k: string]: any;
}
export interface Message {
  id: string; conversation_id: string; sender_id: string; body?: string; created_at: string;
  file?: any; reply_to?: any; reply_to_id?: string; mentions?: any[]; deleted?: boolean; [k: string]: any;
}

interface ChatCtx {
  connected: boolean; loaded: boolean;
  conversations: Conversation[]; unreadTotal: number;
  messages: Record<string, Message[]>; hasMore: Record<string, boolean>;
  typing: Record<string, Record<string, number>>;
  members: Record<string, any[]>; receipts: Record<string, Record<string, { delivered: string | null; read: string | null }>>;
  online: Record<string, boolean>;
  open: (id: string) => Promise<void>;
  loadOlder: (id: string) => Promise<void>;
  send: (id: string, p: { body?: string; mentions?: string[]; reply_to_id?: string; file?: { uri: string; name: string; mime: string } }) => Promise<void>;
  sendTyping: (id: string) => void;
  startDirect: (userId: string) => Promise<string>;
  createGroup: (title: string, memberIds: string[]) => Promise<string>;
  refresh: () => Promise<void>;
  leave: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  removeMessage: (id: string, scope: 'me' | 'all') => Promise<void>;
}

const Ctx = createContext<ChatCtx>(null as any);
export const useChat = () => useContext(Ctx);

const byId = <T extends { id: string }>(list: T[]) => [...new Map(list.map((x) => [x.id, x])).values()];
const newestFirst = (a: Message, b: Message) => +new Date(b.created_at) - +new Date(a.created_at) || String(b.id).localeCompare(String(a.id));

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<ChatCtx['messages']>({});
  const [hasMore, setHasMore] = useState<ChatCtx['hasMore']>({});
  const [typing, setTyping] = useState<ChatCtx['typing']>({});
  const [members, setMembers] = useState<ChatCtx['members']>({});
  const [receipts, setReceipts] = useState<ChatCtx['receipts']>({});
  const [online, setOnline] = useState<ChatCtx['online']>({});
  const socket = useRef<Socket | null>(null);
  const openId = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    const list: Conversation[] = (await api.get('/api/chat/conversations')).data.conversations;
    setConversations(list);
    setLoaded(true);
  }, [user]);

  const markRead = useCallback(async (id: string) => {
    await api.post(`/api/chat/conversations/${id}/read`).catch(() => {});
    setConversations((cs) => cs.map((c) => (c.id === id ? { ...c, unread: 0, unread_mentions: 0 } : c)));
  }, []);

  // Socket lifecycle
  useEffect(() => {
    if (!user) return;
    refresh().catch(() => setLoaded(true));
    const s = io(BASE_URL, { auth: { token: getToken() }, transports: ['websocket', 'polling'] });
    socket.current = s;
    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));

    s.on('chat:message', ({ message, conversation }: any) => {
      const cid = message.conversation_id;
      setMessages((m) => (m[cid] ? { ...m, [cid]: byId([message, ...m[cid]]).sort(newestFirst) } : m));
      if (openId.current === cid) markRead(cid);
      else if (conversation) setConversations((cs) => cs.map((c) => (c.id === cid ? { ...c, ...conversation } : c)));
      refresh().catch(() => {});
    });
    s.on('chat:update', ({ conversation }: any) =>
      setConversations((cs) => cs.map((c) => (c.id === conversation.id ? { ...c, ...conversation } : c))));
    s.on('chat:read', ({ conversation_id }: any) =>
      setConversations((cs) => cs.map((c) => (c.id === conversation_id ? { ...c, unread: 0, unread_mentions: 0 } : c))));
    s.on('chat:removed', ({ conversation_id }: any) =>
      setConversations((cs) => cs.filter((c) => c.id !== conversation_id)));
    s.on('chat:receipt', ({ conversation_id, user_id, delivered_at, read_at }: any) =>
      setReceipts((r) => ({
        ...r,
        [conversation_id]: { ...r[conversation_id], [user_id]: { delivered: delivered_at ?? r[conversation_id]?.[user_id]?.delivered ?? null, read: read_at ?? r[conversation_id]?.[user_id]?.read ?? null } },
      })));
    s.on('chat:deleted', ({ message }: any) =>
      setMessages((m) => ({ ...m, [message.conversation_id]: (m[message.conversation_id] ?? []).map((x) => (x.id === message.id ? { ...x, ...message, deleted: true } : x)) })));
    s.on('chat:presence:init', ({ online }: any) => setOnline(Object.fromEntries((online ?? []).map((u: string) => [u, true]))));
    s.on('chat:presence', ({ user_id, online }: any) => setOnline((o) => ({ ...o, [user_id]: online })));
    s.on('chat:typing', ({ conversation_id, user_id }: any) => {
      setTyping((t) => ({ ...t, [conversation_id]: { ...t[conversation_id], [user_id]: Date.now() } }));
      setTimeout(() => setTyping((t) => {
        const cur = { ...(t[conversation_id] ?? {}) };
        if (Date.now() - (cur[user_id] ?? 0) >= 3000) delete cur[user_id];
        return { ...t, [conversation_id]: cur };
      }), 3200);
    });

    const app = AppState.addEventListener('change', (st) => st === 'active' && refresh().catch(() => {}));
    return () => { s.disconnect(); socket.current = null; app.remove(); };
  }, [user, refresh, markRead]);

  const open = useCallback(async (id: string) => {
    openId.current = id;
    const [msgRes, convRes] = await Promise.all([
      api.get(`/api/chat/conversations/${id}/messages`),
      api.get(`/api/chat/conversations/${id}`).catch(() => null),
    ]);
    const { messages: list, has_more } = msgRes.data;
    setMessages((m) => ({ ...m, [id]: byId<Message>(list).sort(newestFirst) }));
    setHasMore((h) => ({ ...h, [id]: !!has_more }));
    const ms: any[] | undefined = convRes?.data?.members;
    if (ms) {
      setMembers((m) => ({ ...m, [id]: ms }));
      setReceipts((r) => ({ ...r, [id]: Object.fromEntries(ms.map((x) => [x.user_id, { delivered: x.delivered_at ?? null, read: x.read_at ?? null }])) }));
      setOnline((o) => ({ ...o, ...Object.fromEntries(ms.map((x) => [x.user_id, !!x.online])) }));
    }
    markRead(id);
  }, [markRead]);

  const loadOlder = useCallback(async (id: string) => {
    const cur = messages[id] ?? [];
    const oldest = cur[cur.length - 1];
    if (!oldest) return;
    const { messages: list, has_more } =
      (await api.get(`/api/chat/conversations/${id}/messages`, { params: { before: oldest.created_at } })).data;
    setMessages((m) => ({ ...m, [id]: byId<Message>([...(m[id] ?? []), ...list]).sort(newestFirst) }));
    setHasMore((h) => ({ ...h, [id]: !!has_more }));
  }, [messages]);

  const send: ChatCtx['send'] = useCallback(async (id, p) => {
    const fd = new FormData();
    if (p.body) fd.append('body', p.body);
    if (p.mentions?.length) fd.append('mentions', JSON.stringify(p.mentions));
    if (p.reply_to_id) fd.append('reply_to_id', String(p.reply_to_id));
    if (p.file) fd.append('file', { uri: p.file.uri, name: p.file.name, type: p.file.mime } as any);
    const { message } = (await api.post(`/api/chat/conversations/${id}/messages`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120_000, transformRequest: (d) => d,
    })).data;
    setMessages((m) => ({ ...m, [id]: byId<Message>([message, ...(m[id] ?? [])]).sort(newestFirst) }));
    refresh().catch(() => {});
  }, [refresh]);

  const sendTyping = useCallback((id: string) => { socket.current?.emit('chat:typing', { conversation_id: id }); }, []);

  const startDirect = useCallback(async (userId: string) => {
    const { conversation } = (await api.post('/api/chat/conversations/direct', { user_id: userId })).data;
    await refresh();
    return conversation.id as string;
  }, [refresh]);

  const createGroup = useCallback(async (title: string, memberIds: string[]) => {
    const { conversation } = (await api.post('/api/chat/conversations/group', { title, member_ids: memberIds })).data;
    await refresh();
    return conversation.id as string;
  }, [refresh]);

  const leave = useCallback(async (id: string) => {
    await api.delete(`/api/chat/conversations/${id}/members/${user!.id}`);
    setConversations((cs) => cs.filter((c) => c.id !== id));
  }, [user]);

  const remove = useCallback(async (id: string) => {
    await api.delete(`/api/chat/conversations/${id}`);
    setConversations((cs) => cs.filter((c) => c.id !== id));
  }, []);

  const removeMessage = useCallback(async (id: string, scope: 'me' | 'all') => {
    const { message } = (await api.delete(`/api/chat/messages/${id}`, { params: { scope } })).data ?? {};
    setMessages((m) => {
      const out: typeof m = {};
      for (const k of Object.keys(m)) {
        out[+k] = scope === 'me' ? m[k].filter((x) => x.id !== id)
          : m[k].map((x) => (x.id === id ? { ...x, ...(message ?? {}), deleted: true } : x));
      }
      return out;
    });
  }, []);

  const unreadTotal = useMemo(() => conversations.reduce((n, c) => n + (c.unread || 0), 0), [conversations]);

  const value: ChatCtx = {
    connected, loaded, conversations, unreadTotal, messages, hasMore, typing, members, receipts, online,
    open, loadOlder, send, sendTyping, startDirect, createGroup, refresh, leave, remove, removeMessage,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function deleteLabel(c: Pick<Conversation, 'type' | 'owner'>) {
  return c.type === 'DIRECT' ? 'Delete chat' : c.owner ? 'Delete group' : 'Leave group';
}
export function deleteText(c: Pick<Conversation, 'type' | 'owner'>) {
  if (c.type === 'DIRECT') return 'This chat will be removed for you only. The other person keeps their copy.';
  return c.owner ? 'The group and all its messages will be deleted for everyone.'
    : 'You will leave this group and it will be removed from your chats.';
}
