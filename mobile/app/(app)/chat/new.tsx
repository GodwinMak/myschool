import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Button, ErrorBox, Header, IconBtn, Input, Loading, Muted, SearchBox, Segmented, T } from '../../../components/ui';
import { api, errText } from '../../../lib/api';
import { useChat } from '../../../lib/chat';

export default function NewChat() {
  const router = useRouter();
  const { startDirect, createGroup } = useChat();
  const [mode, setMode] = useState<'DIRECT' | 'GROUP'>('DIRECT');
  const [title, setTitle] = useState('');
  const [q, setQ] = useState('');
  const [list, setList] = useState<any[] | null>(null);
  const [err, setErr] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      try { setList((await api.get('/api/chat/contacts', { params: { q: q.trim() || undefined } })).data.contacts); setErr(''); }
      catch (e) { setErr(errText(e, 'Could not load contacts')); }
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const tap = async (c: any) => {
    if (mode === 'GROUP') return setPicked((p) => (p.includes(c.user_id) ? p.filter((x) => x !== c.user_id) : [...p, c.user_id]));
    try { router.replace(`/chat/${await startDirect(c.user_id)}` as any); }
    catch (e) { Alert.alert('Could not start the chat', errText(e, 'Chat')); }
  };

  const create = async () => {
    if (!picked.length) return Alert.alert('Could not create the group', 'Pick at least one person.');
    if (!title.trim()) return Alert.alert('Could not create the group', 'Give the group a name.');
    setBusy(true);
    try { router.replace(`/chat/${await createGroup(title.trim(), picked)}` as any); }
    catch (e) { Alert.alert('Could not create the group', errText(e)); } finally { setBusy(false); }
  };

  return (
    <View className="flex-1 bg-card dark:bg-background-dark">
      <Header title="New chat" left={<IconBtn name="arrow-back" onPress={() => router.back()} />} />
      <View className="p-4" style={{ gap: 12 }}>
        <Segmented value={mode} onChange={setMode} items={[{ value: 'DIRECT', label: 'One to one' }, { value: 'GROUP', label: 'New group' }]} />
        {mode === 'GROUP' ? <Input icon="people" placeholder="Group name" value={title} onChangeText={setTitle} /> : null}
        <SearchBox value={q} onChangeText={setQ} placeholder="Search people" />
      </View>
      {err ? <ErrorBox text={err} /> : !list ? <Loading /> : (
        <FlatList
          data={list}
          keyExtractor={(c) => String(c.user_id)}
          ListEmptyComponent={<Muted className="text-center p-6">No one to chat with.</Muted>}
          renderItem={({ item: c }) => (
            <Pressable onPress={() => tap(c)} className="flex-row items-center px-4 py-3 active:opacity-70">
              <Avatar name={c.name} size={44} />
              <View className="flex-1 ml-3"><T className="font-semibold">{c.name}</T><Muted>{c.subtitle}</Muted></View>
              {mode === 'GROUP' ? <Ionicons name={picked.includes(c.user_id) ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={picked.includes(c.user_id) ? '#2b8cee' : '#cbd5e1'} /> : null}
            </Pressable>
          )}
        />
      )}
      {mode === 'GROUP' ? <View className="p-4"><Button title={`Create group (${picked.length})`} onPress={create} loading={busy} /></View> : null}
    </View>
  );
}
