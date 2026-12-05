import React, { useState } from 'react';
import { View } from 'react-native';
import { Card, Divided, Empty, ErrorBox, H, Loading, Muted, Pill, Row, Screen, SearchBox, Stat } from '../../components/ui';
import { ChildPicker } from '../../components/academic';
import { useLoad } from '../../lib/useLoad';

const TONE: any = { PRESENT: 'green', ABSENT: 'red', LATE: 'blue' };

export default function ChildAttendance() {
  const kids = useLoad<any>('/api/parent/portal/children');
  const list: any[] = kids.data?.children ?? [];
  const [sel, setSel] = useState<number | null>(null);
  const id = sel ?? list[0]?.id;
  const [q, setQ] = useState('');
  const att = useLoad<any>(id ? `/api/attendance/students/${id}` : null);
  const d = att.data;
  const records = (d?.records ?? []).filter((r: any) => `${r.subject} ${r.day} ${r.status}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Screen title="Attendance" sub="Last 30 days" onRefresh={att.refresh} refreshing={att.refreshing}>
      {kids.data && list.length === 0 ? <Empty text="No children are linked to your account yet." /> : (
        <>
          {list.length > 1 ? <ChildPicker kids={list} value={id} onChange={setSel} /> : null}
          {att.error ? <ErrorBox text={att.error} /> : !d ? <Loading /> : (
            <>
              <View className="flex-row" style={{ gap: 8 }}>
                <Stat compact label="Attendance" value={d.rate != null ? `${d.rate}%` : '—'} />
                <Stat compact label="Absent" value={d.counts?.ABSENT ?? 0} />
                <Stat compact label="Late" value={d.counts?.LATE ?? 0} />
              </View>
              <H>Recent lessons</H>
              <SearchBox value={q} onChangeText={setQ} placeholder="Search subject, date or status" />
              {d.records?.length ? (records.length ? (
                <Card><Divided>{records.map((r: any, i: number) => (
                  <Row key={i} title={r.subject ?? 'Lesson'} sub={[r.day, r.start_time, r.note].filter(Boolean).join(' · ')}
                    right={<Pill label={r.status.charAt(0) + r.status.slice(1).toLowerCase()} tone={TONE[r.status] ?? 'amber'} />} />
                ))}</Divided></Card>
              ) : <Empty text="Nothing matches." />) : <Empty text="No attendance recorded yet." />}
              <Muted>Marked by the teacher in each lesson.</Muted>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
