import React, { useState } from 'react';
import { Alert, Modal, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Chips, Divided, Empty, ErrorBox, IconBtn, Loading, Muted, Pill, Screen, SearchBox, T, Text } from '../../components/ui';
import { api, errText } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useLoad } from '../../lib/useLoad';

export default function Subjects() {
  const router = useRouter();
  const { can } = useAuth();
  const canEdit = can('edit_allocations');
  const { data, error, refresh, refreshing, reload } = useLoad<any>('/api/subject/allocations');
  const [q, setQ] = useState('');
  const [f, setF] = useState<'all' | 'no' | 'yes'>('all');
  const [pick, setPick] = useState<any>(null);
  const [tq, setTq] = useState('');

  const groups: any[] = data?.groups ?? [];
  const rows = groups.filter((g) =>
    (f === 'all' || (f === 'no' ? !g.teacher_id : !!g.teacher_id)) &&
    `${g.subject} ${g.class_label} ${g.sub_class ?? ''} ${g.teacher ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()));

  const assign = async (teacher_id: number | null) => {
    const g = pick; setPick(null);
    try {
      await api.post('/api/subject/allocations/set', { groups: [{ subject_id: g.subject_id, class_level_id: g.class_level_id, sub_class_level_id: g.sub_class_level_id, teacher_id }] });
      reload();
    } catch (e) { Alert.alert('Could not save', errText(e, 'Try again')); }
  };

  const teachers = (data?.teachers ?? []).filter((t: any) => t.name.toLowerCase().includes(tq.trim().toLowerCase()));

  return (
    <Screen title="Subjects" sub="Who teaches what" left={<IconBtn name="arrow-back" onPress={() => router.back()} />} onRefresh={refresh} refreshing={refreshing}>
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : (
        <>
          <View className="flex-row" style={{ gap: 8 }}>
            <Card className="flex-1 p-3"><Muted>Allocated</Muted><Text className="text-xl font-bold text-green-600">{data.summary?.allocated}</Text></Card>
            <Card className="flex-1 p-3"><Muted>Not allocated</Muted><Text className="text-xl font-bold text-red-600">{data.summary?.not_allocated}</Text></Card>
          </View>
          <SearchBox value={q} onChangeText={setQ} placeholder="Search subject, class or teacher" />
          <Chips items={[{ value: 'all', label: 'All' }, { value: 'no', label: 'Not allocated' }, { value: 'yes', label: 'Allocated' }]} value={f} onChange={setF as any} />
          {rows.length === 0 ? <Empty text="Nothing matches." /> : (
            <Card><Divided>{rows.map((g, i) => (
              <Pressable key={i} disabled={!canEdit} onPress={() => { setTq(''); setPick(g); }} className="flex-row items-center px-4 py-3">
                <View className="flex-1 pr-2"><T numberOfLines={1}>{g.subject}</T><Muted>{[g.class_label, g.sub_class].filter(Boolean).join(' ')}</Muted></View>
                {g.teacher ? <Text className="text-sm text-main dark:text-main-dark" numberOfLines={1}>{g.teacher}</Text> : <Pill label="No teacher" tone="red" />}
              </Pressable>
            ))}</Divided></Card>
          )}
          <Muted>{canEdit ? 'Tap a row to choose its teacher.' : 'You can view allocations but not change them.'}</Muted>
        </>
      )}
      <Modal visible={!!pick} animationType="slide" transparent onRequestClose={() => setPick(null)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-card dark:bg-card-dark rounded-t-3xl p-4" style={{ maxHeight: '75%', gap: 12 }}>
            <View className="flex-row items-center justify-between">
              <View className="flex-1"><T className="font-bold">{pick?.subject}</T><Muted>{[pick?.class_label, pick?.sub_class].filter(Boolean).join(' ')}</Muted></View>
              <IconBtn name="close" onPress={() => setPick(null)} />
            </View>
            <SearchBox value={tq} onChangeText={setTq} placeholder="Search teachers" />
            {pick?.teacher_id ? <Pressable onPress={() => assign(null)} className="py-3"><Text className="text-red-600 font-semibold">Remove teacher</Text></Pressable> : null}
            <View>
              {teachers.slice(0, 40).map((t: any) => (
                <Pressable key={t.id} onPress={() => assign(t.id)} className="py-3 flex-row justify-between">
                  <Text className="text-main dark:text-main-dark">{t.name}</Text>
                  {t.id === pick?.teacher_id ? <Text className="text-primary">✓</Text> : null}
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
