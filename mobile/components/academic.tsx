import React, { useState } from 'react';
import { Alert, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Button, Card, Chips, Divided, Empty, ErrorBox, H, IconBtn, Loading, Muted, Pill, Row, Screen, T, Text } from './ui';
import { api, errText } from '../lib/api';
import { useLoad } from '../lib/useLoad';

export function Field({ label, value }: { label: string; value?: any }) {
  return (
    <View className="flex-row justify-between py-3 px-4">
      <Muted>{label}</Muted>
      <T className="font-medium flex-1 text-right ml-4" numberOfLines={1}>{value ?? '—'}</T>
    </View>
  );
}

export function Head({ name, sub }: { name: string; sub?: string }) {
  return (
    <Card className="p-5 items-center">
      <Avatar name={name} size={72} />
      <T className="font-bold text-lg mt-3 text-center">{name}</T>
      {!!sub && <Muted>{sub}</Muted>}
    </Card>
  );
}

const gradeColor = (g?: string) => (g === 'A' ? 'text-green-600' : g === 'B' ? 'text-primary' : g === 'F' ? 'text-red-600' : 'text-amber-600');

export function ReportCards({ reports, name }: { reports: any[]; name: string }) {
  if (!reports?.length) return <Empty text={`No exam results for ${name} yet.`} />;
  return (
    <View style={{ gap: 16 }}>
      {reports.map((r, i) => (
        <View key={i} style={{ gap: 12 }}>
          <View>
            <Text className="text-lg font-bold text-main dark:text-main-dark">{r.exam_type} · {r.year}{r.term ? ` · ${r.term}` : ''}</Text>
            <Muted>{[r.class_label, r.sub_class].filter(Boolean).join(' ')}</Muted>
          </View>
          <View className="flex-row" style={{ gap: 8 }}>
            {[
              { l: 'Average', v: r.average != null ? `${r.average}%` : '—', c: 'text-main dark:text-main-dark' },
              { l: 'Grade', v: r.overall_grade ?? '—', c: 'text-primary' },
              { l: 'Position', v: r.rank_class ?? '—', c: 'text-main dark:text-main-dark', s: r.class_size ? `/ ${r.class_size}` : undefined },
            ].map((s) => (
              <Card key={s.l} className="flex-1 items-center py-4">
                <Text className="text-[11px] tracking-widest uppercase text-sub">{s.l}</Text>
                <Text className={`text-2xl font-bold mt-1 ${s.c}`}>{s.v}</Text>
                {s.s ? <Text className="text-xs text-sub">{s.s}</Text> : null}
              </Card>
            ))}
          </View>
          <Card className="overflow-hidden">
            <View className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex-row justify-between">
              <Text className="text-xs font-bold tracking-widest uppercase text-sub">Subject performance</Text>
              <Ionicons name="stats-chart" size={16} color="#94a3b8" />
            </View>
            <View className="flex-row px-4 py-2.5 bg-slate-50 dark:bg-background-dark">
              <Text className="flex-1 text-xs tracking-widest uppercase text-sub">Subject</Text>
              <Text className="w-20 text-center text-xs tracking-widest uppercase text-sub">Score</Text>
              <Text className="w-16 text-right text-xs tracking-widest uppercase text-sub">Grade</Text>
            </View>
            {(r.rows ?? []).map((row: any, j: number) => (
              <View key={j} className="flex-row items-center px-4 py-3.5 border-t border-slate-100 dark:border-slate-700">
                <T className="flex-1 font-medium" numberOfLines={1}>{row.subject}</T>
                <Muted className="w-20 text-center">{row.marks != null ? `${row.marks}%` : '—'}</Muted>
                <Text className={`w-16 text-right font-bold ${gradeColor(row.grade)}`}>{row.grade ?? '—'}</Text>
              </View>
            ))}
          </Card>
          {r.class_teacher_comment || r.head_teacher_comment ? (
            <View className="rounded-2xl bg-primary-soft dark:bg-card-dark p-4 border border-primary/10" style={{ gap: 8 }}>
              {r.class_teacher_comment ? (
                <View>
                  <View className="flex-row items-center mb-1.5"><Ionicons name="school" size={18} color="#2b8cee" /><Text className="ml-2 font-bold text-main dark:text-main-dark">Class teacher</Text></View>
                  <T>{r.class_teacher_comment}</T>
                  {r.class_teacher ? <Muted className="mt-1">{r.class_teacher}</Muted> : null}
                </View>
              ) : null}
              {r.class_teacher_comment && r.head_teacher_comment ? <View className="h-px bg-slate-200 dark:bg-slate-700 my-2" /> : null}
              {r.head_teacher_comment ? (
                <View>
                  <View className="flex-row items-center mb-1.5"><Ionicons name="ribbon" size={18} color="#2b8cee" /><Text className="ml-2 font-bold text-main dark:text-main-dark">Head teacher</Text></View>
                  <T>{r.head_teacher_comment}</T>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

/** Editable teacher/head-teacher comment for one report. */
function Comment({ r, studentId, field, label }: { r: any; studentId: number; field: string; label: string }) {
  const [text, setText] = useState<string>(r[field] ?? '');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await api.put('/api/exam/academic/comment', {
        student_id: studentId, exam_type_id: r.exam_type_id, exam_year: r.year, term_id: r.term_id, field, comment: text,
      });
      Alert.alert('Saved', `${label} saved.`);
    } catch (e) { Alert.alert('Could not save', errText(e, 'Try again')); } finally { setBusy(false); }
  };
  return (
    <Card className="p-4">
      <H>{label}</H>
      <TextInput value={text} onChangeText={setText} multiline maxLength={1000} placeholder="Write a comment…" placeholderTextColor="#94a3b8"
        className="text-main dark:text-main-dark" style={{ minHeight: 90, textAlignVertical: 'top', fontFamily: 'Lexend_400Regular', marginTop: 8 }} />
      <Button title="Save comment" loading={busy} onPress={save} />
    </Card>
  );
}

export function StudentReport({ id, only }: { id: number; only?: any }) {
  const { data, error } = useLoad<any>(`/api/exam/academic/student/${id}`);
  if (error) return <ErrorBox text={error} />;
  if (!data) return <Loading />;
  const reports = only ? data.reports.filter((r: any) => r === only || (r.exam_type_id === only.exam_type_id && r.year === only.year && r.term_id === only.term_id)) : data.reports;
  const name = data.student?.name ?? '';
  return (
    <View style={{ gap: 16 }}>
      <ReportCards reports={reports} name={name} />
      {data.can_comment && reports[0] ? (
        <>
          {data.can_comment.class_teacher ? <Comment r={reports[0]} studentId={data.student.id} field="class_teacher_comment" label="Class teacher comment" /> : null}
          {data.can_comment.head_teacher ? <Comment r={reports[0]} studentId={data.student.id} field="head_teacher_comment" label="Head teacher comment" /> : null}
          <Muted>Comments are visible to the school and parent.</Muted>
        </>
      ) : null}
    </View>
  );
}

/** student detail -> choose report -> report, all inside one screen. */
export function StudentFlow({ id, name, admission_no, onBack, extra }: { id: number; name: string; admission_no?: string; onBack: () => void; extra?: any }) {
  const [view, setView] = useState<'detail' | 'list' | 'report'>('detail');
  const [picked, setPicked] = useState<any>(null);
  const { data, error } = useLoad<any>(`/api/exam/academic/student/${id}`);
  const info = data?.student ?? extra ?? {};

  if (view === 'detail') {
    return (
      <Screen title="Student" left={<IconBtn name="arrow-back" onPress={onBack} />}>
        <Head name={name} sub={admission_no ? `Adm. ${admission_no}` : 'Student'} />
        <Card>
          <Divided>
            <Field label="Admission no." value={admission_no} />
            <Field label="Class" value={[info.class_label, info.sub_class].filter(Boolean).join(' ') || undefined} />
          </Divided>
        </Card>
        <Button title="View report" icon="document-text" onPress={() => setView('list')} />
      </Screen>
    );
  }
  if (view === 'list') {
    return (
      <Screen title="Choose a report" left={<IconBtn name="arrow-back" onPress={() => setView('detail')} />}>
        {error ? <ErrorBox text={error} /> : !data ? <Loading /> : data.reports.length === 0 ? <Empty text="No exam results for this student yet." /> : (
          <Card>
            <Divided>
              {data.reports.map((r: any, i: number) => (
                <Row key={i} icon="document-text"
                  title={`${r.exam_type} · ${r.year}${r.term ? ` · ${r.term}` : ''}`}
                  sub={[[r.class_label, r.sub_class].filter(Boolean).join(' '), r.average != null ? `${r.average}%` : null].filter(Boolean).join(' · ')}
                  onPress={() => { setPicked(r); setView('report'); }} />
              ))}
            </Divided>
          </Card>
        )}
      </Screen>
    );
  }
  return (
    <Screen title="Report" left={<IconBtn name="arrow-back" onPress={() => setView('list')} />}>
      <StudentReport id={id} only={picked} />
    </Screen>
  );
}

export function UserDetail({ u, isAdmin, onBack, onChild }: { u: any; isAdmin?: boolean; onBack: () => void; onChild: (c: any) => void }) {
  const name = [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(' ');
  const kids = useLoad<any>(u.role === 'PARENT' ? `/api/parent/user/${u.id}/children` : null);
  const students: any[] = kids.data?.students ?? kids.data?.children ?? [];
  return (
    <Screen title={u.role === 'PARENT' ? 'Parent' : 'Teacher'} left={<IconBtn name="arrow-back" onPress={onBack} />}>
      <Head name={name} sub={u.role === 'PARENT' ? 'Parent' : 'Teacher'} />
      <Card>
        <Divided>
          <Field label="Email" value={u.email} />
          <Field label="Phone" value={u.phone} />
          {u.gender ? <Field label="Gender" value={u.gender} /> : null}
          {isAdmin ? <Field label="Username" value={u.username} /> : null}
          <View className="flex-row justify-between items-center py-3 px-4">
            <Muted>Status</Muted>
            <Pill label={u.status === 'ACTIVE' || u.status === 'Active' ? 'Active' : 'Inactive'} tone={u.status === 'ACTIVE' || u.status === 'Active' ? 'green' : 'red'} />
          </View>
        </Divided>
      </Card>
      {u.role === 'PARENT' && students.length ? (
        <>
          <H>Children</H>
          <Card>
            <Divided>
              {students.map((c) => (
                <Row key={c.id} icon="school" title={c.name} sub={[c.class_label, c.admission_no ? `Adm. ${c.admission_no}` : null].filter(Boolean).join(' · ')} onPress={() => onChild(c)} />
              ))}
            </Divided>
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

export function ChildPicker({ kids, value, onChange }: { kids: any[]; value: number; onChange: (id: number) => void }) {
  return <Chips items={kids.map((k: any) => ({ value: k.id, label: k.name }))} value={value} onChange={onChange} />;
}
