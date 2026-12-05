import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Card, Divided, Empty, ErrorBox, H, Loading, Muted, Row, Screen, SearchBox } from '../../components/ui';
import { StudentFlow } from '../../components/academic';
import { api, errText } from '../../lib/api';

export default function Students() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [list, setList] = useState<any[] | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState<any>(null);

  useEffect(() => {
    if (q.trim().length < 2) { setList(null); setErr(''); return; }
    setBusy(true);
    const t = setTimeout(async () => {
      try { setList((await api.get('/api/exam/academic/students', { params: { search: q.trim() } })).data.students); setErr(''); }
      catch (e) { setErr(errText(e, 'Search failed')); } finally { setBusy(false); }
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  if (sel) return <StudentFlow id={sel.id} name={sel.name} admission_no={sel.admission_no} onBack={() => setSel(null)} />;

  return (
    <Screen title="Students" sub="Look up a student and see their exam results">
      <SearchBox value={q} onChangeText={setQ} placeholder="Student name or admission no." />
      <Card><Row icon="grid" title="Browse by class" sub="Class lists and head-counts" onPress={() => router.push('/classes' as any)} /></Card>
      {busy ? <Loading /> : err ? <ErrorBox text={err} /> : list ? (
        list.length ? (
          <>
            <H>Results</H>
            <Card><Divided>{list.map((s) => (
              <Row key={s.id} title={s.name} sub={s.admission_no ? `Adm. ${s.admission_no}` : undefined} onPress={() => setSel(s)} />
            ))}</Divided></Card>
          </>
        ) : <Empty text="No student found." />
      ) : <Muted>Type at least 2 letters. You only see students you are allowed to.</Muted>}
    </Screen>
  );
}
