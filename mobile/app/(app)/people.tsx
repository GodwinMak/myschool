import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Avatar, Card, Chips, Divided, Empty, ErrorBox, Loading, Muted, Row, Screen, SearchBox, Text } from '../../components/ui';
import { StudentFlow, UserDetail } from '../../components/academic';
import { api, errText } from '../../lib/api';
import { useAuth } from '../../lib/auth';

const LIMIT = 30;

export default function People() {
  const { isAdmin } = useAuth();
  const [role, setRole] = useState<'TEACHER' | 'PARENT'>('PARENT');
  const [q, setQ] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(true);
  const [err, setErr] = useState('');
  const [sel, setSel] = useState<any>(null);
  const [child, setChild] = useState<any>(null);

  const fetchPage = async (p: number) => {
    const { data } = await api.get('/api/user', { params: { q: q.trim() || undefined, role, limit: LIMIT, page: p } });
    return data;
  };

  useEffect(() => {
    setBusy(true); setPage(1);
    const t = setTimeout(async () => {
      try { const d = await fetchPage(1); setUsers(d.users); setTotal(d.total); setErr(''); }
      catch (e) { setErr(errText(e, 'Could not load people')); } finally { setBusy(false); }
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, role]);

  const more = async () => {
    const d = await fetchPage(page + 1);
    setUsers((u) => [...u, ...d.users]); setTotal(d.total); setPage(page + 1);
  };

  if (child) return <StudentFlow id={child.id} name={child.name} admission_no={child.admission_no} onBack={() => setChild(null)} />;
  if (sel) return <UserDetail u={sel} isAdmin={isAdmin} onBack={() => setSel(null)} onChild={setChild} />;

  return (
    <Screen title="Staff & parents" sub="Teachers and parents in your school">
      <SearchBox value={q} onChangeText={setQ} placeholder="Search name or email" />
      <Chips items={[{ value: 'TEACHER', label: 'Teachers' }, { value: 'PARENT', label: 'Parents' }]} value={role} onChange={setRole} />
      {busy ? <Loading /> : err ? <ErrorBox text={err} /> : users.length === 0 ? <Empty text="Nobody matches your search." /> : (
        <>
          <Muted>{total} found</Muted>
          <Card><Divided>{users.map((u) => {
            const name = [u.first_name, u.middle_name, u.last_name].filter(Boolean).join(' ');
            return (
              <View key={u.id} className="flex-row items-center pl-4">
                <Avatar name={name} size={40} />
                <View className="flex-1">
                  <Row title={name} sub={[u.email, u.phone].filter(Boolean).join(' · ')} onPress={() => setSel(u)} />
                </View>
              </View>
            );
          })}</Divided></Card>
          {users.length < total ? (
            <Pressable onPress={more} className="self-center px-6 py-3 rounded-full bg-primary-soft"><Text className="text-primary font-semibold">Load more</Text></Pressable>
          ) : null}
          <Muted className="text-center">Showing {users.length} of {total}</Muted>
        </>
      )}
    </Screen>
  );
}
