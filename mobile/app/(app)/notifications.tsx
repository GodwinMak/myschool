import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Divided, Empty, ErrorBox, IconBtn, Loading, Row, Screen } from '../../components/ui';
import { api } from '../../lib/api';
import { useNotifs } from '../../lib/notifs';
import { useLoad } from '../../lib/useLoad';

function ago(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(iso).toLocaleDateString();
}

export default function Notifications() {
  const router = useRouter();
  const { reload: reloadBadge } = useNotifs();
  const { data, error, refresh, refreshing, reload } = useLoad<any>('/api/notifications');
  const list: any[] = data?.notifications ?? [];

  const markRead = async (ids: number[] | 'all') => {
    await api.post('/api/notifications/read', ids === 'all' ? { all: true } : { ids }).catch(() => {});
    await reload(); reloadBadge();
  };
  const open = async (n: any) => {
    if (!n.read) markRead([n.id]);
    router.push((n.type === 'ANNOUNCEMENT' ? '/announcements' : '/calendar') as any);
  };

  return (
    <Screen title="Notifications" onRefresh={refresh} refreshing={refreshing} left={<IconBtn name="arrow-back" onPress={() => router.back()} />}>
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : (
        <>
          {data.unread > 0 ? <Button title="Mark all as read" variant="outline" onPress={() => markRead('all')} /> : null}
          {list.length === 0 ? <Empty text="Nothing yet. Announcements and event reminders show up here." /> : (
            <Card>
              <Divided>
                {list.map((n) => (
                  <Row key={n.id}
                    icon={n.type === 'ANNOUNCEMENT' ? 'megaphone' : 'alarm'}
                    bg={n.read ? 'bg-slate-100' : 'bg-primary-soft'} tint={n.read ? '#94a3b8' : '#2b8cee'}
                    title={n.title} sub={[n.body, ago(n.created_at)].filter(Boolean).join(' · ')}
                    onPress={() => open(n)}
                    right={!n.read ? <View className="h-2.5 w-2.5 rounded-full bg-primary" /> : undefined} />
                ))}
              </Divided>
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
