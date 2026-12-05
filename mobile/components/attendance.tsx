import React, { useState } from 'react';
import { Alert, Modal, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Button, Card, Chips, Divided, Empty, ErrorBox, H, IconBtn, Input, LoadMore, Loading, Muted, Pill, Row, SearchBox, Stat, T, Text, useLoadMore,
} from './ui';
import { FormModal } from './form';
import { api, errText } from '../lib/api';
import { useAuth } from '../lib/auth';
import { deviceInfo, getHere } from '../lib/location';
import { useLoad } from '../lib/useLoad';

const hm = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '—');
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function SignCard() {
  const { data, error, reload } = useLoad<any>('/api/attendance/me/today');
  const [busy, setBusy] = useState('');
  const act = async (kind: 'check-in' | 'check-out') => {
    setBusy(kind);
    try {
      const here = await getHere();
      await api.post(`/api/attendance/me/${kind}`, { ...here, ...(await deviceInfo()) });
      await reload();
    } catch (e: any) {
      Alert.alert(kind === 'check-in' ? 'Could not sign in' : 'Could not sign out', e?.response ? errText(e, 'Try again') : e?.message ?? 'Try again');
    } finally { setBusy(''); }
  };
  const rec = data?.record;
  return (
    <Card className="p-5">
      <View className="flex-row items-center justify-between">
        <T className="font-bold text-base">Today at school</T>
        {data ? (!rec?.in_at ? <Pill label="Not signed in" tone="amber" /> : <Pill label={rec.out_at ? 'Signed out' : 'On site'} tone={rec.out_at ? 'slate' : 'green'} />) : null}
      </View>
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : (
        <>
          <View className="flex-row mt-3" style={{ gap: 8 }}>
            <Stat compact label="Signed in" value={hm(rec?.in_at)} />
            <Stat compact label="Signed out" value={hm(rec?.out_at)} />
          </View>
          {!data.geo_set ? <Muted className="mt-3">The school location is not set yet. Ask the school admin to set it.</Muted> : (
            !rec?.in_at ? <View className="mt-3"><Button title="Sign in" icon="location" loading={busy === 'check-in'} onPress={() => act('check-in')} /></View>
              : !rec?.out_at ? <View className="mt-3"><Button title="Sign out" variant="outline" icon="log-out" loading={busy === 'check-out'} onPress={() => act('check-out')} /></View>
                : <Muted className="mt-3">You are done for today. See you tomorrow.</Muted>
          )}
          {data.geo_set ? <Muted className="mt-2">You must be within {data.radius_m} m of the school.</Muted> : null}
          <Muted className="mt-1">{data.device?.registered ? `Your phone: ${data.device.name} registered. Only this phone can sign you in.` : 'Your phone is registered the first time you sign in. After that only this phone can sign you in.'}</Muted>
        </>
      )}
    </Card>
  );
}

export function Lessons() {
  const router = useRouter();
  const { data, error } = useLoad<any>('/api/attendance/lessons/mine');
  return (
    <View style={{ gap: 12 }}>
      <H>Your lessons today</H>
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : data.lessons?.length ? (
        <Card><Divided>{data.lessons.map((l: any) => (
          <Row key={l.id} icon="time" title={l.subject}
            sub={`${[l.class_label, l.sub_class].filter(Boolean).join(' ')} · ${l.start_time}–${l.end_time}`}
            onPress={() => router.push({ pathname: '/lesson', params: { id: l.id } } as any)}
            right={l.marked ? <Pill label={l.absent ? `Marked · ${l.absent} absent` : 'Marked'} tone={l.absent ? 'red' : 'green'} /> : <Pill label="Mark" tone="blue" />} />
        ))}</Divided></Card>
      ) : <Empty text="No lessons on your timetable today." />}
    </View>
  );
}

export function OnSite() {
  const { data, error } = useLoad<any>('/api/attendance/teachers');
  const [q, setQ] = useState('');
  const list = (data?.teachers ?? []).filter((t: any) => t.name.toLowerCase().includes(q.trim().toLowerCase()));
  const { shown, hasMore, more } = useLoadMore(list);
  return (
    <View style={{ gap: 12 }}>
      <H>Teachers today</H>
      <SearchBox value={q} onChangeText={setQ} placeholder="Search teacher" />
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : list.length === 0 ? <Empty text={q ? 'No teacher matches.' : 'No teachers yet.'} /> : (
        <>
          <Card><Divided>{shown.map((t: any) => (
            <Row key={t.user_id} title={t.name}
              sub={t.in_at ? `In ${hm(t.in_at)}${t.out_at ? ` · Out ${hm(t.out_at)}` : ''}` : 'Not signed in'}
              right={<Pill label={!t.in_at ? 'Absent' : t.out_at ? 'Left' : 'On site'} tone={!t.in_at ? 'red' : t.out_at ? 'slate' : 'green'} />} />
          ))}</Divided></Card>
          <LoadMore hasMore={hasMore} onPress={more} />
        </>
      )}
    </View>
  );
}

export function Phones() {
  const { isAdmin } = useAuth();
  const { data, error, reload } = useLoad<any>('/api/attendance/devices');
  const [q, setQ] = useState('');
  const list = (data?.teachers ?? []).filter((t: any) => t.name.toLowerCase().includes(q.trim().toLowerCase()));
  const { shown, hasMore, more } = useLoadMore(list);
  const reset = (t: any) =>
    Alert.alert('Reset phone', `${t.name} will register their next phone the next time they sign in.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: async () => {
        try { await api.delete(`/api/attendance/devices/${t.user_id}`); reload(); } catch (e) { Alert.alert('Could not reset', errText(e, 'Try again')); }
      } },
    ]);
  return (
    <View style={{ gap: 12 }}>
      <H>Teacher phones</H>
      <SearchBox value={q} onChangeText={setQ} placeholder="Search teacher" />
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : list.length === 0 ? <Empty text="No teachers match." /> : (
        <>
          <Card><Divided>{shown.map((t: any) => (
            <Row key={t.user_id} icon="phone-portrait" title={t.name} sub={t.registered ? t.device_name : 'No phone yet'}
              right={<View className="flex-row items-center" style={{ gap: 8 }}>
                <Pill label={t.registered ? 'Registered' : 'None'} tone={t.registered ? 'green' : 'slate'} />
                {isAdmin && t.registered ? <Pressable onPress={() => reset(t)} className="px-3 py-2 rounded-full bg-red-50"><Text className="text-red-600 text-xs font-bold">Reset</Text></Pressable> : null}
              </View>} />
          ))}</Divided></Card>
          <LoadMore hasMore={hasMore} onPress={more} />
        </>
      )}
    </View>
  );
}

export function GeoCard() {
  const { data, reload } = useLoad<any>('/api/attendance/geo');
  const [radius, setRadius] = useState(150);
  const [busy, setBusy] = useState(false);
  const geo = data?.geo;
  const save = async () => {
    setBusy(true);
    try {
      const here = await getHere();
      await api.put('/api/attendance/geo', { lat: here.lat, lng: here.lng, radius_m: radius });
      Alert.alert('School location saved', 'Teachers can now sign in within the radius of where you are standing.');
      reload();
    } catch (e: any) { Alert.alert('Could not save', e?.response ? errText(e, 'Try again') : e?.message ?? 'Try again'); } finally { setBusy(false); }
  };
  return (
    <Card className="p-5">
      <T className="font-bold text-base">School location</T>
      <Muted className="mt-1">{geo ? `Set · radius ${geo.radius_m} m (${geo.lat.toFixed(5)}, ${geo.lng.toFixed(5)})` : 'Not set. Stand at the school (the middle of the compound), choose a radius and save.'}</Muted>
      <View className="mt-3"><Chips items={[100, 150, 250, 400].map((r) => ({ value: r, label: `${r} m` }))} value={radius} onChange={setRadius} /></View>
      <View className="mt-3"><Button title={geo ? 'Use my current location instead' : 'Use my current location'} icon="locate" loading={busy} onPress={save} /></View>
    </Card>
  );
}

function ClassPicker({ classes, cls, setCls, sub, setSub }: any) {
  const c = classes.find((x: any) => x.id === cls);
  return (
    <View style={{ gap: 10 }}>
      <Chips items={classes.map((x: any) => ({ value: x.id, label: x.label }))} value={cls} onChange={(v: any) => { setCls(v); setSub(0); }} />
      {c?.streams?.length ? (
        <Chips items={[{ value: 0, label: 'Whole class' }, ...c.streams.map((s: any) => ({ value: s.id, label: s.name }))]} value={sub} onChange={setSub} />
      ) : null}
    </View>
  );
}

export function Timetable({ opt }: { opt: any }) {
  const { can, isAdmin } = useAuth();
  const canEdit = isAdmin || can('edit_allocations');
  const classes: any[] = opt?.classes ?? [];
  const [cls, setCls] = useState<number>(classes[0]?.id);
  const [sub, setSub] = useState(0);
  const [day, setDay] = useState((new Date().getDay() + 6) % 7 + 1 > 6 ? 1 : ((new Date().getDay() + 6) % 7) + 1);
  const { data, error, reload } = useLoad<any>(cls ? '/api/attendance/timetable' : null, { class_level_id: cls, sub_class_level_id: sub || undefined });
  const [f, setF] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const subjects: any[] = (opt?.subjects ?? []).filter((s: any) => !s.offered || s.offered.some((o: any) => o === cls || o.class_level_id === cls));
  const slots = (data?.slots ?? []).filter((s: any) => s.weekday === day);

  const save = async () => {
    setBusy(true);
    try {
      const body = { class_level_id: cls, sub_class_level_id: sub || null, weekday: f.weekday, start_time: f.start, end_time: f.end, subject_id: f.subject };
      if (f.id) await api.put(`/api/attendance/timetable/${f.id}`, body); else await api.post('/api/attendance/timetable', body);
      setF(null); reload();
    } catch (e) { Alert.alert('Could not save', errText(e, 'Try again')); } finally { setBusy(false); }
  };
  const del = () =>
    Alert.alert('Delete lesson', 'Its attendance records will be removed too.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.delete(`/api/attendance/timetable/${f.id}`); setF(null); reload(); } catch (e) { Alert.alert('Could not delete', errText(e, 'Try again')); }
      } },
    ]);

  return (
    <View style={{ gap: 12 }}>
      <ClassPicker classes={classes} cls={cls} setCls={setCls} sub={sub} setSub={setSub} />
      <Chips items={[1, 2, 3, 4, 5, 6].map((d) => ({ value: d, label: DAYS[d % 7] }))} value={day} onChange={setDay} />
      {canEdit ? <Button title="Add lesson" icon="add" onPress={() => setF({ id: '', weekday: day, start: '08:00', end: '08:40', subject: subjects[0]?.id })} /> : null}
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : slots.length === 0 ? <Empty text={`No lessons on ${DAYS[day % 7]}.`} /> : (
        <Card><Divided>{slots.map((s: any) => (
          <Row key={s.id} icon="time" title={s.subject}
            sub={`${s.start_time}–${s.end_time} · ${s.teacher ?? 'no teacher yet'}${s.sub_class ? ` · ${s.sub_class}` : ''}`}
            onPress={canEdit ? () => setF({ id: s.id, weekday: s.weekday, start: s.start_time, end: s.end_time, subject: s.subject_id }) : undefined} />
        ))}</Divided></Card>
      )}
      <FormModal visible={!!f} title={f?.id ? 'Edit lesson' : 'New lesson'} onClose={() => setF(null)}>
        {f ? (
          <>
            <H>Day</H>
            <Chips items={[1, 2, 3, 4, 5, 6].map((d) => ({ value: d, label: DAYS[d % 7] }))} value={f.weekday} onChange={(v) => setF({ ...f, weekday: v })} />
            <Input label="Starts (HH:MM)" value={f.start} onChangeText={(v) => setF({ ...f, start: v })} autoCapitalize="none" />
            <Input label="Ends (HH:MM)" value={f.end} onChangeText={(v) => setF({ ...f, end: v })} autoCapitalize="none" />
            <H>Subject</H>
            {subjects.length === 0 ? <Muted>This class has no subjects yet.</Muted> : <Chips items={subjects.map((s) => ({ value: s.id, label: s.name }))} value={f.subject} onChange={(v) => setF({ ...f, subject: v })} />}
            <Muted>The teacher is whoever is allocated to this subject for the class.</Muted>
            <Button title="Save" loading={busy} onPress={save} />
            {f.id ? <Button title="Delete lesson" variant="danger" onPress={del} /> : null}
          </>
        ) : null}
      </FormModal>
    </View>
  );
}

export function Report({ opt }: { opt: any }) {
  const classes: any[] = opt?.classes ?? [];
  const [cls, setCls] = useState<number>(classes[0]?.id);
  const [sub, setSub] = useState(0);
  const [q, setQ] = useState('');
  const { data, error } = useLoad<any>(cls ? '/api/attendance/report' : null, { class_level_id: cls, sub_class_level_id: sub || undefined });
  const list = (data?.students ?? []).filter((s: any) => `${s.name} ${s.admission_no ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()));
  const { shown, hasMore, more } = useLoadMore(list);
  return (
    <View style={{ gap: 12 }}>
      <ClassPicker classes={classes} cls={cls} setCls={setCls} sub={sub} setSub={setSub} />
      <SearchBox value={q} onChangeText={setQ} placeholder="Search student or adm. no" />
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : (data.students ?? []).length === 0 ? <Empty text="No students in this class." /> : list.length === 0 ? <Empty text="No student matches." /> : (
        <>
          <Muted>{data.from} to {data.to}</Muted>
          <Card><Divided>{shown.map((s: any) => (
            <Row key={s.student_id} title={s.name}
              sub={`${s.total} lessons · ${s.LATE ?? s.late ?? 0} late · ${s.ABSENT ?? s.absent ?? 0} absent${s.admission_no ? ` · Adm. ${s.admission_no}` : ''}`}
              right={<Pill label={s.rate != null ? `${s.rate}%` : '—'} tone={s.rate == null ? 'slate' : s.rate >= 90 ? 'green' : s.rate < 75 ? 'red' : 'amber'} />} />
          ))}</Divided></Card>
          <LoadMore hasMore={hasMore} onPress={more} />
        </>
      )}
    </View>
  );
}
