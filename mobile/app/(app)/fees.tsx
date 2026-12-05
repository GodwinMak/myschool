import React, { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Card, Chips, Empty, ErrorBox, H, Loading, Muted, Screen, T, Text } from '../../components/ui';
import { ChildPicker } from '../../components/academic';
import { Charges, Payments, Totals } from '../../components/fees';
import { useLoad } from '../../lib/useLoad';

export default function Fees() {
  const { child } = useLocalSearchParams<{ child?: string }>();
  const kids = useLoad<any>('/api/parent/portal/children');
  const list: any[] = kids.data?.children ?? [];
  const [sel, setSel] = useState<number | null>(child ? +child : null);
  const id = sel ?? list[0]?.id;
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const fees = useLoad<any>(id ? `/api/parent/portal/children/${id}/fees` : null, { year });
  const d = fees.data;
  const info = d?.payment_info;

  return (
    <Screen title="School fees" sub={d?.student?.name} onRefresh={fees.refresh} refreshing={fees.refreshing}>
      {kids.data && list.length === 0 ? <Empty text="No children are linked to your account yet." /> : (
        <>
          {list.length > 1 ? <ChildPicker kids={list} value={id} onChange={setSel} /> : null}
          <Chips items={[thisYear, thisYear - 1, thisYear - 2].map((y) => ({ value: y, label: String(y) }))} value={year} onChange={setYear} />
          {fees.error ? <ErrorBox text={fees.error} /> : !d ? <Loading /> : d.problem ? <Empty text={`No fee statement for ${year} yet.`} /> : (
            <>
              <Totals {...d.totals} />
              <H>Charges</H>
              <Charges charges={d.charges} />
              <H>Payments received</H>
              <Payments payments={d.payments} method />
              {info?.mobile_money_accounts?.length || info?.bank_accounts?.length ? (
                <>
                  <H>How to pay</H>
                  <Card className="p-4">
                    {info.mobile_money_accounts?.map((m: any, i: number) => (
                      <View key={i} className="mb-1.5"><Text className="font-bold text-main dark:text-main-dark">{m.operator} · {m.number}</Text><Muted>{m.account_name}</Muted></View>
                    ))}
                    {info.bank_accounts?.map((b: any, i: number) => (
                      <View key={i} className="mb-1.5"><Text className="font-bold text-main dark:text-main-dark">{b.bank} · {b.account_no}</Text><Muted>{b.account_name}</Muted></View>
                    ))}
                    <Muted className="mt-1 text-xs">
                      Use {d.student?.name}{d.student?.admission_no ? ` (Adm. ${d.student.admission_no})` : ''} as the reference. The school office records your payment.
                    </Muted>
                  </Card>
                </>
              ) : null}
            </>
          )}
        </>
      )}
    </Screen>
  );
}
