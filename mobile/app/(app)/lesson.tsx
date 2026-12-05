import React, { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, Divided, Empty, ErrorBox, IconBtn, Loading, Muted, Screen, T, Text } from '../../components/ui';
import { api, errText } from '../../lib/api';
import { useLoad } from '../../lib/useLoad';

const OPTS = [
  { v: 'PRESENT', l: 'P', on: 'bg-green-500' },
  { v: 'ABSENT', l: 'A', on: 'bg-red-500' },
  { v: 'LATE', l: 'L', on: 'bg-amber-500' },
  { v: 'EXCUSED', l: 'E', on: 'bg-blue-500' },
];

export default function Lesson() {
  const { id, date } = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { data, error, reload } = useLoad<any>(`/api/attendance/lessons/${id}/students`, date ? { date } : undefined);
  const [marks, setMarks] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.students) setMarks(Object.fromEntries(data.students.filter((s: any) => s.status).map((s: any) => [s.student_id, s.status])));
  }, [data]);

  const students: any[] = data?.students ?? [];
  const lesson = data?.lesson;
  const canMark = !!data?.can_mark;
  const counts = OPTS.map((o) => ({ ...o, n: Object.values(marks).filter((x) => x === o.v).length }));

  const save = async () => {
    const entries = Object.entries(marks).map(([student_id, status]) => ({ student_id: +student_id, status }));
    if (!entries.length) return Alert.alert('Nothing to save', 'Mark at least one student first.');
    setSaving(true);
    try {
      const r = await api.put(`/api/attendance/lessons/${id}/students`, { date: data.date ?? date, entries });
      const n = r.data.saved ?? entries.length;
      Alert.alert('Saved', `${n} student${n === 1 ? '' : 's'} saved.`);
      reload();
    } catch (e) { Alert.alert('Could not save', errText(e)); } finally { setSaving(false); }
  };

  return (
    <Screen
      title={lesson?.subject ?? 'Lesson'}
      left={<IconBtn name="arrow-back" onPress={() => router.back()} />}
    >
      {lesson ? <Muted>{[lesson.class_label, lesson.sub_class].filter(Boolean).join(' ')} · {lesson.day} · {lesson.start_time} – {lesson.end_time}</Muted> : null}
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : students.length === 0 ? <Empty text="No students are placed in this class yet." /> : (
        <>
          {!canMark ? <Muted>You can view this lesson but not change it today.</Muted> : (
            <Pressable onPress={() => setMarks(Object.fromEntries(students.map((s) => [s.student_id, 'PRESENT'])))} className="self-start px-4 py-2 rounded-full bg-primary-soft">
              <Text className="text-primary font-semibold text-sm">Mark everyone present</Text>
            </Pressable>
          )}
          <View className="flex-row" style={{ gap: 8 }}>
            {counts.map((c) => (
              <View key={c.v} className="flex-1 rounded-xl bg-card dark:bg-card-dark items-center py-2">
                <Text className="text-lg font-bold text-main dark:text-main-dark">{c.n}</Text>
                <Text className="text-[11px] text-sub">{c.v.charAt(0) + c.v.slice(1).toLowerCase()}</Text>
              </View>
            ))}
          </View>
          <Card>
            <Divided>
              {students.map((s) => (
                <View key={s.student_id} className="flex-row items-center px-4 py-3">
                  <View className="flex-1 pr-2">
                    <T numberOfLines={1}>{s.name}</T>
                    {s.admission_no ? <Muted>Adm. {s.admission_no}</Muted> : null}
                  </View>
                  <View className="flex-row" style={{ gap: 6 }}>
                    {OPTS.map((o) => {
                      const on = marks[s.student_id] === o.v;
                      return (
                        <Pressable key={o.v} disabled={!canMark} onPress={() => setMarks((m) => ({ ...m, [s.student_id]: o.v }))}
                          className={`w-9 h-9 rounded-full items-center justify-center ${on ? o.on : 'bg-slate-100 dark:bg-slate-800'}`}>
                          <Text className={`font-bold ${on ? 'text-white' : 'text-sub'}`}>{o.l}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
            </Divided>
          </Card>
          <Muted>P present · A absent · L late · E excused</Muted>
          {canMark ? <Button title="Save attendance" onPress={save} loading={saving} /> : null}
        </>
      )}
    </Screen>
  );
}
