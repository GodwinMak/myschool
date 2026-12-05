import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Card, Empty, ErrorBox, Loading, Muted, Section, Stat, T, Text, feePill, Pill } from './ui';
import { displayName, useAuth } from '../lib/auth';
import { useChat } from '../lib/chat';
import { useLoad } from '../lib/useLoad';
import { tshShort } from '../lib/format';

export const greet = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good Morning,' : h < 17 ? 'Good Afternoon,' : 'Good Evening,';
};

const KIND: Record<string, { icon: any; bg: string; tint: string }> = {
  EXAM: { icon: 'document-text', bg: 'bg-red-50', tint: '#ef4444' },
  HOLIDAY: { icon: 'sunny', bg: 'bg-green-50', tint: '#16a34a' },
  SPORTS: { icon: 'football', bg: 'bg-amber-50', tint: '#d97706' },
  MEETING: { icon: 'people', bg: 'bg-purple-50', tint: '#9333ea' },
  EVENT: { icon: 'calendar', bg: 'bg-blue-50', tint: '#2b8cee' },
};

export function Upcoming() {
  const router = useRouter();
  const from = new Date().toISOString().slice(0, 10);
  const { data } = useLoad<any>('/api/calendar', { from });
  const events = (data?.events ?? []).filter((e: any) => (e.end_date ?? e.start_date) >= from).slice(0, 3);
  return (
    <View style={{ gap: 12 }}>
      <Section title="Coming up at school" action="View All" onAction={() => router.push('/calendar' as any)} />
      {!data ? <Loading /> : events.length === 0 ? <Empty text="No upcoming events." /> : events.map((e: any) => {
        const k = KIND[e.kind] ?? KIND.EVENT;
        const d = new Date(`${e.start_date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
        return (
          <Card key={e.id} className="p-3.5 flex-row items-center">
            <View className={`h-11 w-11 rounded-xl items-center justify-center mr-3 ${k.bg}`}><Ionicons name={k.icon} size={22} color={k.tint} /></View>
            <View className="flex-1">
              <T className="font-bold" numberOfLines={1}>{e.title}</T>
              <Muted>{d}{e.venue ? ` • ${e.venue}` : ''}</Muted>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
          </Card>
        );
      })}
    </View>
  );
}

export function RecentChat() {
  const router = useRouter();
  const { conversations, me } = useChat() as any;
  const { user } = useAuth();
  const c = conversations.find((x: any) => x.last_message && !x.last_message.deleted);
  if (!c) return null;
  const m = c.last_message;
  const preview = m.file ? m.file.name : m.body;
  return (
    <Pressable onPress={() => router.push(`/chat/${c.id}` as any)} className="rounded-2xl bg-primary p-4 flex-row items-center"
      style={{ shadowColor: '#2b8cee', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}>
      <Avatar name={c.title} group={c.type === 'GROUP'} size={48} />
      <View className="flex-1 mx-3">
        <View className="flex-row justify-between">
          <Text className="text-white font-bold text-base" numberOfLines={1}>{c.title}</Text>
          {c.unread ? <Text className="text-blue-100 text-xs">{c.unread} new</Text> : null}
        </View>
        <View className="flex-row items-center mt-0.5">
          {m.file ? <Ionicons name="attach" size={18} color="#bfdbfe" style={{ marginRight: 2 }} /> : null}
          <Text className="text-white/90 text-base flex-1" numberOfLines={1}>{m.sender_id === user?.id ? 'You: ' : ''}{preview}</Text>
        </View>
      </View>
      <Ionicons name="chatbubble" size={26} color="#ffffff" />
    </Pressable>
  );
}

export function ParentDashboard({ greeting, right }: any) {
  const router = useRouter();
  const kids = useLoad<any>('/api/parent/portal/children');
  const children: any[] = kids.data?.children ?? [];
  const [sel, setSel] = useState<number | null>(null);
  const child = children.find((c) => c.id === sel) ?? children[0];
  const rep = useLoad<any>(child ? `/api/parent/portal/children/${child.id}/report` : null);
  const exam = rep.data?.reports?.[0];
  const rows: any[] = exam?.rows ?? [];

  if (kids.error) return <ErrorBox text={kids.error} />;
  if (!kids.data) return <Loading />;
  if (!children.length) return <Empty text="No children are linked to your account yet. Ask the school office to link them." />;

  return (
    <View style={{ gap: 16 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 16 }} style={{ marginHorizontal: -16 }}>
        <View style={{ width: 4 }} />
        {children.map((c) => {
          const on = c.id === child?.id;
          return (
            <Pressable key={c.id} onPress={() => setSel(c.id)}
              className={`w-40 rounded-3xl items-center py-5 px-3 ${on ? 'bg-primary' : 'bg-card dark:bg-card-dark'}`}
              style={on ? { shadowColor: '#2b8cee', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 } : { shadowColor: '#0f2744', shadowOpacity: 0.06, shadowRadius: 12, elevation: 2 }}>
              <Avatar name={c.name} size={64} />
              <Text className={`mt-3 font-bold ${on ? 'text-white' : 'text-main dark:text-main-dark'}`} numberOfLines={1}>{c.name}</Text>
              <Text className={`text-xs mt-0.5 ${on ? 'text-blue-100' : 'text-sub'}`} numberOfLines={1}>{c.class_label || 'No class'}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {child?.fees ? (
        <Card className="p-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-bold text-main dark:text-main-dark">School fees {kids.data?.year}</Text>
            <Pill {...(feePill(child.fees.status) as any)} />
          </View>
          <View className="flex-row mt-3" style={{ gap: 8 }}>
            <Stat compact label="Total" value={tshShort(child.fees.total)} />
            <Stat compact label="Paid" value={tshShort(child.fees.paid)} />
            <Stat compact label="Balance" value={tshShort(child.fees.balance)} />
          </View>
          <Pressable onPress={() => router.push({ pathname: '/tabs/fees', params: { child: child.id } } as any)} className="mt-3 h-11 rounded-xl bg-primary-soft items-center justify-center">
            <Text className="text-primary font-bold">View fee statement</Text>
          </Pressable>
        </Card>
      ) : null}

      <Card className="p-5">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-xl font-bold text-main dark:text-main-dark">Latest Grades</Text>
            {exam ? <Muted>{exam.exam_type} • {exam.year} • {exam.term}</Muted> : <Muted>No exam results yet</Muted>}
          </View>
          {exam ? <View className="px-3 py-1.5 rounded-xl bg-primary-soft"><Text className="text-primary font-bold">{exam.overall_grade} {exam.average}%</Text></View> : null}
        </View>
        {rows.length ? (
          <View className="flex-row items-end justify-between mt-5" style={{ height: 120 }}>
            {rows.slice(0, 6).map((r, i) => (
              <View key={i} className="flex-1 items-center justify-end h-full">
                <Text className="text-[10px] text-sub mb-1">{r.marks ?? r.p}%</Text>
                <View className="rounded-t-lg bg-primary" style={{ height: `${Math.max(4, Math.min(100, Number(r.marks ?? r.p) || 0)) * 0.8}%`, width: 22 }} />
                <Text className="text-[10px] text-sub mt-2" numberOfLines={1}>{r.subject}</Text>
              </View>
            ))}
          </View>
        ) : null}
        <Pressable onPress={() => router.push({ pathname: '/tabs/reports', params: { child: child?.id } } as any)} className="mt-4">
          <Text className="text-primary font-bold text-center">Open report cards</Text>
        </Pressable>
      </Card>
    </View>
  );
}

const QUICK = [
  { icon: 'people', title: 'People', sub: 'Search students, teachers and parents', to: '/people' },
  { icon: 'school', title: 'Students & report cards', sub: "Look up a student's results", to: '/tabs/students' },
  { icon: 'grid', title: 'Classes', sub: 'Class lists and head-counts', to: '/classes' },
  { icon: 'calendar', title: 'School calendar', sub: 'Terms, exams and events', to: '/calendar' },
];

export function StaffDashboard() {
  const router = useRouter();
  const { user, isAdmin } = useAuth();
  const { data, error } = useLoad<any>('/api/school/dashboard/summary');
  if (error) return <ErrorBox text={error} />;
  if (!data) return <Loading />;
  const t = data.totals ?? {};
  const g = data.gender ?? {};
  const f = data.fees;
  return (
    <View style={{ gap: 16 }}>
      {data.teacher_roles?.length ? (
        <Card className="p-4"><Muted>Your roles: {data.teacher_roles.join(', ')}</Muted></Card>
      ) : null}

      {data.current_terms?.length ? data.current_terms.map((term: any, i: number) => (
        <Card key={i} className="p-4 flex-row items-center">
          <View className="h-11 w-11 rounded-xl bg-green-50 items-center justify-center mr-3"><Ionicons name="time" size={22} color="#16a34a" /></View>
          <View><T className="font-bold">{term.name} is running</T><Muted>Ends {term.end_date}</Muted></View>
        </Card>
      )) : null}

      <Card className="p-4 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="h-14 w-14 rounded-2xl bg-primary-soft items-center justify-center mr-3"><Ionicons name="school" size={28} color="#2b8cee" /></View>
          <View>
            <Muted>Total Students</Muted>
            <Text className="text-3xl font-bold text-main dark:text-main-dark">{Number(t.students ?? 0).toLocaleString()}</Text>
          </View>
        </View>
        <View className="items-end"><Muted>{g.male} boys</Muted><Muted>{g.female} girls</Muted></View>
      </Card>

      <View className="flex-row" style={{ gap: 12 }}>
        <Stat icon="person" label="Teachers" value={t.teachers} sub="Active" />
        <Stat icon="people" label="Parents" value={t.parents} sub="Registered" />
      </View>

      {f && !f.structure_missing ? (
        <Card className="p-4">
          <Text className="text-lg font-bold text-main dark:text-main-dark mb-3">Fees {f.year}</Text>
          <View className="flex-row" style={{ gap: 8 }}>
            <Stat compact label="Expected" value={tshShort(f.total)} />
            <Stat compact tone="green" label="Collected" value={tshShort(f.paid)} />
            <Stat compact tone="red" label="Balance" value={tshShort(f.balance)} />
          </View>
        </Card>
      ) : null}

      {data.attention?.length ? (
        <>
          <Section title="Needs attention" />
          {data.attention.map((a: any) => (
            <Card key={a.key} className="p-3.5 flex-row items-center">
              <Ionicons name="alert-circle" size={22} color="#d97706" />
              <Text className="flex-1 ml-3 text-base text-main dark:text-main-dark">{a.text}</Text>
            </Card>
          ))}
        </>
      ) : null}

      <Section title="Quick Actions" />
      {QUICK.map((q, i) => {
        // People: solid blue circle, Students: dark circle, the rest: soft circle with a blue glyph.
        const bg = i === 0 ? 'bg-primary' : i === 1 ? 'bg-main' : 'bg-primary-soft';
        const fg = i < 2 ? '#ffffff' : '#2b8cee';
        return (
          <Pressable key={q.to} onPress={() => router.push(q.to as any)}>
            <Card className="p-3.5 flex-row items-center">
              <View className={`h-11 w-11 rounded-full items-center justify-center mr-3 ${bg}`}>
                <Ionicons name={q.icon as any} size={22} color={fg} />
              </View>
              <View className="flex-1">
                <T className="font-bold text-base">{q.title}</T>
                <Muted>{q.sub}</Muted>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
            </Card>
          </Pressable>
        );
      })}
    </View>
  );
}
