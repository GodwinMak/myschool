import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { Card, Divided, Empty, ErrorBox, IconBtn, Loading, Muted, Row, Screen } from '../../components/ui';
import { StudentFlow } from '../../components/academic';
import { useLoad } from '../../lib/useLoad';

export default function Classes() {
  const router = useRouter();
  const [cls, setCls] = useState<any>(null);
  const [stu, setStu] = useState<any>(null);
  const overview = useLoad<any>('/api/class-level/overview');
  const detail = useLoad<any>(cls ? `/api/class-level/details/${cls.id}` : null);

  if (stu) return <StudentFlow id={stu.student_id} name={stu.name} admission_no={stu.admission_no} onBack={() => setStu(null)} />;

  if (cls) {
    return (
      <Screen title={detail.data?.label ?? cls.label ?? 'Class'} left={<IconBtn name="arrow-back" onPress={() => setCls(null)} />}
        onRefresh={detail.refresh} refreshing={detail.refreshing}>
        {detail.error ? <ErrorBox text={detail.error} /> : !detail.data ? <Loading /> : (detail.data.roster ?? []).length === 0 ? <Empty text="No students in this class." /> : (
          <Card><Divided>{detail.data.roster.map((s: any) => (
            <Row key={s.student_id} title={s.name}
              sub={[s.admission_no ? `Adm. ${s.admission_no}` : null, s.gender].filter(Boolean).join(' · ')}
              onPress={() => setStu(s)} />
          ))}</Divided></Card>
        )}
      </Screen>
    );
  }

  const classes: any[] = overview.data?.classes ?? [];
  return (
    <Screen title="Classes" left={<IconBtn name="arrow-back" onPress={() => router.back()} />} onRefresh={overview.refresh} refreshing={overview.refreshing}>
      {overview.error ? <ErrorBox text={overview.error} /> : !overview.data ? <Loading /> : classes.length === 0 ? <Empty text="No classes to show." /> : (
        <>
          <Card><Divided>{classes.map((c) => (
            <Row key={c.id} icon="school" title={c.label}
              sub={[`${c.students?.total ?? 0} students`, `${c.students?.male ?? 0} boys, ${c.students?.female ?? 0} girls`, c.sub_classes?.length ? `${c.sub_classes.length} ${c.sub_classes.length === 1 ? "stream" : "streams"}` : null].filter(Boolean).join(' · ')}
              wrap
              onPress={() => setCls(c)} />
          ))}</Divided></Card>
          <Muted className="text-base">Tap a class to see its students.</Muted>
        </>
      )}
    </Screen>
  );
}
