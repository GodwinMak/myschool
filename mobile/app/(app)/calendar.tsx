import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Chips, Empty, ErrorBox, IconBtn, Input, Loading, Muted, Pill, Screen, T, Text } from '../../components/ui';
import { FormModal } from '../../components/form';
import { api, errText } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useLoad } from '../../lib/useLoad';

const KINDS = [
  { value: 'EVENT', label: 'Event', tone: 'blue' }, { value: 'HOLIDAY', label: 'Holiday', tone: 'green' },
  { value: 'EXAM', label: 'Exam', tone: 'red' }, { value: 'SPORTS', label: 'Sports', tone: 'amber' },
  { value: 'MEETING', label: 'Meeting', tone: 'slate' },
];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const BLANK = { id: '', title: '', start_date: '', end_date: '', kind: 'EVENT', participants: '', activity: '', venue: '' };

export default function Calendar() {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [month, setMonth] = useState<number | 'all'>('all');
  const { data, error, refresh, refreshing, reload } = useLoad<any>('/api/calendar', { year });
  const [f, setF] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const events: any[] = (data?.events ?? []).filter((e: any) => month === 'all' || new Date(`${e.start_date}T00:00:00`).getMonth() === month);

  const save = async () => {
    setBusy(true);
    try {
      const body = { title: f.title, start_date: f.start_date, end_date: f.end_date || null, kind: f.kind, participants: f.participants, activity: f.activity, venue: f.venue };
      if (f.id) await api.put(`/api/calendar/${f.id}`, body); else await api.post('/api/calendar', body);
      setF(null); reload();
    } catch (e) { Alert.alert('Could not save', errText(e, 'Try again')); } finally { setBusy(false); }
  };
  const del = () =>
    Alert.alert('Delete event', `Delete "${f.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.delete(`/api/calendar/${f.id}`); setF(null); reload(); } catch (e) { Alert.alert('Could not delete', errText(e, 'Try again')); }
      } },
    ]);
  const set = (k: string) => (v: string) => setF((s: any) => ({ ...s, [k]: v }));

  return (
    <Screen title="School calendar" onRefresh={refresh} refreshing={refreshing}
      left={<IconBtn name="arrow-back" onPress={() => router.back()} />}
      right={isAdmin ? <IconBtn name="add" color="#2b8cee" onPress={() => setF({ ...BLANK, start_date: `${year}-01-01` })} /> : undefined}>
      <Chips items={[thisYear - 1, thisYear, thisYear + 1].map((y) => ({ value: y, label: String(y) }))} value={year} onChange={setYear} />
      <Chips items={[{ value: 'all' as any, label: 'All' }, ...MONTHS.map((m, i) => ({ value: i as any, label: m }))]} value={month as any} onChange={setMonth as any} />
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : events.length === 0 ? <Empty text="Nothing on the calendar for this selection." /> : events.map((e) => {
        const k = KINDS.find((x) => x.value === e.kind) ?? KINDS[0];
        return (
          <Pressable key={e.id} disabled={!isAdmin} onPress={() => setF({ ...BLANK, ...e, end_date: e.end_date ?? '', participants: e.participants ?? '', activity: e.activity ?? '', venue: e.venue ?? '' })}>
            <Card className="p-4">
              <View className="flex-row justify-between items-start">
                <Text className="font-semibold flex-1 pr-2 text-main dark:text-main-dark">{e.title}</Text>
                <Pill label={k.label} tone={k.tone} />
              </View>
              <Muted className="mt-2">{e.start_date}{e.end_date && e.end_date !== e.start_date ? ` → ${e.end_date}` : ''}</Muted>
              {[e.venue, e.participants, e.activity].filter(Boolean).length ? <Muted className="mt-1">{[e.venue, e.participants, e.activity].filter(Boolean).join(' · ')}</Muted> : null}
            </Card>
          </Pressable>
        );
      })}

      <FormModal visible={!!f} title={f?.id ? 'Edit event' : 'New event'} onClose={() => setF(null)}>
        {f ? (
          <>
            <Input label="Event name" value={f.title} onChangeText={set('title')} />
            <Input label="Start date (YYYY-MM-DD)" value={f.start_date} onChangeText={set('start_date')} autoCapitalize="none" />
            <Input label="End date (optional)" value={f.end_date} onChangeText={set('end_date')} autoCapitalize="none" />
            <Chips items={KINDS.map(({ value, label }) => ({ value, label }))} value={f.kind} onChange={set('kind')} />
            <Input label="Participants" value={f.participants} onChangeText={set('participants')} />
            <Input label="Activity" value={f.activity} onChangeText={set('activity')} />
            <Input label="Venue" value={f.venue} onChangeText={set('venue')} />
            <Button title="Save" loading={busy} disabled={!f.title.trim() || !f.start_date} onPress={save} />
            {f.id ? <Button title="Delete event" variant="danger" onPress={del} /> : null}
          </>
        ) : null}
      </FormModal>
    </Screen>
  );
}
