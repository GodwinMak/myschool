import React, { useState } from 'react';
import { View } from 'react-native';
import { ErrorBox, Loading, Screen, Segmented } from '../../components/ui';
import { GeoCard, Lessons, OnSite, Phones, Report, SignCard, Timetable } from '../../components/attendance';
import { useAuth } from '../../lib/auth';
import { useLoad } from '../../lib/useLoad';

export default function Attendance() {
  const { user, isAdmin, can } = useAuth();
  const [tab, setTab] = useState<'today' | 'timetable' | 'report'>('today');
  const opts = useLoad<any>('/api/exam/options');
  const full = isAdmin || can('dashboard_full');
  return (
    <Screen title="Attendance" sub="Teachers, timetable and students" onRefresh={opts.refresh} refreshing={opts.refreshing}>
      <Segmented items={[{ value: 'today', label: 'Today' }, { value: 'timetable', label: 'Timetable' }, { value: 'report', label: 'Reports' }]} value={tab} onChange={setTab} />
      {opts.error ? <ErrorBox text={opts.error} /> : !opts.data ? <Loading /> : (
        <View style={{ gap: 16 }}>
          {tab === 'today' ? (
            <>
              {user?.role === 'TEACHER' ? <><SignCard /><Lessons /></> : null}
              {full ? <><GeoCard /><OnSite /><Phones /></> : null}
            </>
          ) : tab === 'timetable' ? <Timetable opt={opts.data} /> : <Report opt={opts.data} />}
        </View>
      )}
    </Screen>
  );
}
