import React, { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Empty, ErrorBox, Loading, Screen } from '../../components/ui';
import { ChildPicker, ReportCards } from '../../components/academic';
import { useLoad } from '../../lib/useLoad';

export default function Reports() {
  const { child } = useLocalSearchParams<{ child?: string }>();
  const kids = useLoad<any>('/api/parent/portal/children');
  const list: any[] = kids.data?.children ?? [];
  const [sel, setSel] = useState<number | null>(child ? +child : null);
  const id = sel ?? list[0]?.id;
  const rep = useLoad<any>(id ? `/api/parent/portal/children/${id}/report` : null);
  return (
    <Screen title="Exam reports" sub="Latest first" onRefresh={rep.refresh} refreshing={rep.refreshing}>
      {kids.data && list.length === 0 ? <Empty text="No children are linked to your account yet." /> : (
        <>
          {list.length > 1 ? <ChildPicker kids={list} value={id} onChange={setSel} /> : null}
          {rep.error ? <ErrorBox text={rep.error} /> : !rep.data ? <Loading /> : <ReportCards reports={rep.data.reports} name={rep.data.student?.name ?? ''} />}
        </>
      )}
    </Screen>
  );
}
