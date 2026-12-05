import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Chips, Divided, Empty, ErrorBox, H, IconBtn, Loading, Muted, Pill, Screen, SearchBox, T, Text, feePill } from '../../components/ui';
import { Charges, Payments, Totals } from '../../components/fees';
import { useLoad } from '../../lib/useLoad';
import { tshShort } from '../../lib/format';

export default function Finance() {
  const router = useRouter();
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'owing'>('all');
  const [sel, setSel] = useState<any>(null);
  const list = useLoad<any>('/api/finance/students', { year });
  const one = useLoad<any>(sel ? `/api/finance/students/${sel.student_id ?? sel.id}` : null, { year });

  if (sel) {
    const d = one.data;
    return (
      <Screen title={d?.student?.name ?? sel.name} sub={`Fees ${year}`} left={<IconBtn name="arrow-back" onPress={() => setSel(null)} />} onRefresh={one.refresh} refreshing={one.refreshing}>
        {one.error ? <ErrorBox text={one.error} /> : !d ? <Loading /> : d.problem ? <Empty text={d.message ?? 'No statement.'} /> : (
          <>
            <Totals {...d.totals} />
            <H>Charges</H>
            <Charges charges={d.charges} />
            <H>Payments</H>
            <Payments payments={d.payments} empty="No payments recorded." />
            <Muted>Payments are recorded by the school admin.</Muted>
          </>
        )}
      </Screen>
    );
  }

  const d = list.data;
  const s = d?.summary;
  const rows = (d?.students ?? []).filter((r: any) =>
    (filter === 'all' || r.balance > 0) &&
    (`${r.name} ${r.class_label ?? ''}`).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Screen title="Finance" sub="Student fees" left={<IconBtn name="arrow-back" onPress={() => router.back()} />} onRefresh={list.refresh} refreshing={list.refreshing}>
      <Chips items={[thisYear, thisYear - 1, thisYear - 2].map((y) => ({ value: y, label: String(y) }))} value={year} onChange={setYear} />
      {list.error ? <ErrorBox text={list.error} /> : !d ? <Loading /> : d.structure_missing ? <Empty text={`No fee structure for ${year} yet.`} /> : (
        <>
          <Totals total={s.expected} paid={s.collected} balance={s.outstanding} labels={['Expected', 'Collected', 'Owing']} />
          <SearchBox value={q} onChangeText={setQ} placeholder="Search student or class" />
          <Chips items={[{ value: 'all', label: 'All students' }, { value: 'owing', label: `With balance (${s.with_balance})` }]} value={filter} onChange={setFilter as any} />
          {rows.length === 0 ? <Empty text="No students match." /> : (
            <Card><Divided>{rows.map((r: any) => {
              const p = feePill(r.status);
              return (
                <Pressable key={r.student_id ?? r.id} onPress={() => setSel(r)} className="px-4 py-3 flex-row items-center">
                  <View className="flex-1 pr-2"><T numberOfLines={1}>{r.name}</T><Muted>{r.class_label}</Muted></View>
                  <View className="items-end">
                    <Pill label={r.overdue ? 'Overdue' : p.label} tone={r.overdue ? 'red' : p.tone} />
                    <Text className="text-xs text-sub mt-1">{r.balance > 0 ? `Owes ${tshShort(r.balance)}` : 'Paid up'}</Text>
                  </View>
                </Pressable>
              );
            })}</Divided></Card>
          )}
        </>
      )}
    </Screen>
  );
}
