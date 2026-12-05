import React, { useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Chips, Empty, ErrorBox, IconBtn, Input, Loading, Muted, Pill, Screen, SearchBox, T, Text } from '../../components/ui';
import { FormModal } from '../../components/form';
import { api, errText } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useLoad } from '../../lib/useLoad';

const AUD: Record<string, string> = { ALL: 'Everyone', PARENTS: 'Parents', TEACHERS: 'Teachers', SELECTED: 'Chosen' };

export default function Announcements() {
  const router = useRouter();
  const { isAdmin } = useAuth();
  const { data, error, refresh, refreshing, reload } = useLoad<any>('/api/announcements');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('ALL');
  const [picked, setPicked] = useState<number[]>([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const recips = useLoad<any>(open && audience === 'SELECTED' ? '/api/announcements/recipients' : null, q ? { q } : undefined);

  const people: any[] = recips.data?.people ?? [];
  const canPost: boolean = data?.can_post ?? false;
  const items: any[] = data?.announcements ?? [];
  const toggle = (id: number) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const send = async () => {
    setBusy(true);
    try {
      const r = await api.post('/api/announcements', { title, body, audience, ...(audience === 'SELECTED' ? { recipient_ids: picked } : {}) });
      const n = r.data?.notified ?? 0;
      Alert.alert('Sent', `${n} ${n === 1 ? 'person was' : 'people were'} notified.`);
      setOpen(false); setTitle(''); setBody(''); setPicked([]); reload();
    } catch (e) { Alert.alert('Could not send', errText(e, 'Try again')); } finally { setBusy(false); }
  };

  const del = (a: any) =>
    Alert.alert('Delete announcement', `Delete "${a.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.delete(`/api/announcements/${a.id}`); reload(); } catch (e) { Alert.alert('Could not delete', errText(e, 'Try again')); }
      } },
    ]);

  return (
    <Screen title="Announcements" onRefresh={refresh} refreshing={refreshing}
      left={<IconBtn name="arrow-back" onPress={() => router.back()} />}
      right={canPost ? <IconBtn name="add" color="#2b8cee" onPress={() => setOpen(true)} /> : undefined}>
      {error ? <ErrorBox text={error} /> : !data ? <Loading /> : items.length === 0 ? <Empty text="No announcements yet." /> : items.map((a) => (
        <Card key={a.id} className="p-4">
          <View className="flex-row justify-between items-start">
            <Text className="font-bold flex-1 pr-2 text-main dark:text-main-dark">{a.title}</Text>
            <Pill label={AUD[a.audience] ?? a.audience} tone="blue" />
          </View>
          <T className="mt-2">{a.body}</T>
          <Muted className="mt-2">{a.author_name ? `${a.author_name} · ` : ''}To: {a.audience === 'SELECTED' ? (a.to ? `${a.to}` : `${a.recipient_count ?? 0} chosen`) : AUD[a.audience]} · {a.created_at ? new Date(a.created_at).toLocaleDateString() : ''}</Muted>
          {a.mine || isAdmin ? <View className="mt-3"><Button title="Delete" variant="outline" onPress={() => del(a)} /></View> : null}
        </Card>
      ))}

      <FormModal visible={open} title="New announcement" onClose={() => setOpen(false)}>
        <Text className="text-xs font-bold uppercase tracking-widest text-sub">Send to</Text>
        <Chips items={[{ value: 'ALL', label: 'Parents & teachers' }, { value: 'PARENTS', label: 'Parents' }, { value: 'TEACHERS', label: 'Teachers' }, { value: 'SELECTED', label: 'Choose people' }]} value={audience} onChange={setAudience} />
        {audience === 'SELECTED' ? (
          <View style={{ gap: 8 }}>
            <SearchBox value={q} onChangeText={setQ} placeholder="Search people" />
            <View className="flex-row justify-between">
              <Muted>{picked.length} chosen</Muted>
              <Pressable onPress={() => setPicked(people.map((p) => p.id))}><Text className="text-primary font-bold">Choose all shown</Text></Pressable>
            </View>
            {people.length === 0 ? <Muted>No one found.</Muted> : people.map((p) => (
              <Pressable key={p.id} onPress={() => toggle(p.id)} className="flex-row items-center py-2">
                <Ionicons name={picked.includes(p.id) ? 'checkbox' : 'square-outline'} size={22} color={picked.includes(p.id) ? '#2b8cee' : '#94a3b8'} />
                <View className="ml-3 flex-1"><T>{p.name ?? [p.first_name, p.last_name].filter(Boolean).join(' ')}</T><Muted>{p.role === 'PARENT' ? 'Parent' : 'Teacher'}</Muted></View>
              </Pressable>
            ))}
          </View>
        ) : null}
        <Input label="Title" value={title} onChangeText={setTitle} maxLength={120} />
        <Input label="Message" value={body} onChangeText={setBody} multiline numberOfLines={5} textAlignVertical="top" maxLength={2000} style={{ minHeight: 120 }} />
        <Button title="Send announcement" loading={busy} disabled={!title.trim() || !body.trim() || (audience === 'SELECTED' && !picked.length)} onPress={send} />
      </FormModal>
    </Screen>
  );
}
