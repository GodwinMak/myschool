import React from 'react';
import { View } from 'react-native';
import { Card, Divided, Empty, H, Muted, Pill, Stat, T, Text, feePill } from './ui';
import { tsh, tshShort } from '../lib/format';

export function Totals({ total, paid, balance, labels = ['Total', 'Paid', 'Balance'] }: any) {
  return (
    <View className="flex-row" style={{ gap: 8 }}>
      <Stat compact label={labels[0]} value={tshShort(total)} />
      <Stat compact label={labels[1]} value={tshShort(paid)} />
      <Stat compact label={labels[2]} value={tshShort(balance)} />
    </View>
  );
}

export function Charges({ charges }: { charges: any[] }) {
  return (
    <Card><Divided>{(charges ?? []).map((c, i) => {
      const p = feePill(c.status);
      return (
        <View key={i} className="p-4">
          <View className="flex-row justify-between items-center">
            <T className="font-semibold flex-1" numberOfLines={1}>{c.name}</T>
            <Pill label={c.overdue ? 'Overdue' : p.label} tone={c.overdue ? 'red' : p.tone} />
          </View>
          <Muted className="mt-1">{c.due_date ? `Due ${c.due_date} · ` : ''}{tsh(c.paid)} of {tsh(c.amount)}</Muted>
          {Number(c.balance) > 0 ? <Text className="text-red-600 text-sm font-semibold mt-0.5">Balance {tsh(c.balance)}</Text> : null}
        </View>
      );
    })}</Divided></Card>
  );
}

export function Payments({ payments, empty = 'No payments recorded yet.', method }: { payments: any[]; empty?: string; method?: boolean }) {
  if (!payments?.length) return <Empty text={empty} />;
  const M: any = { MOBILE_MONEY: 'Mobile money', BANK: 'Bank', CASH: 'Cash' };
  return (
    <Card><Divided>{payments.map((p, i) => (
      <View key={p.id ?? i} className="p-4 flex-row justify-between">
        <T className="font-semibold">{tsh(p.amount)}</T>
        <Muted>{[p.date, method ? M[p.method] ?? p.method : null, p.reference_no].filter(Boolean).join(' · ')}</Muted>
      </View>
    ))}</Divided></Card>
  );
}
