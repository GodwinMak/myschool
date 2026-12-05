import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Empty, Header, IconBtn, Loading, Muted, SearchBox, Segmented, T, Text } from '../../../components/ui';
import { deleteLabel, deleteText, useChat } from '../../../lib/chat';
import { useAuth } from '../../../lib/auth';

function when(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  if (d.toDateString() === new Date().toDateString()) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const days = (Date.now() - +d) / 86400000;
  return days < 7 ? d.toLocaleDateString([], { weekday: 'short' }) : d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

function preview(c: any, myId?: string) {
  const m = c.last_message;
  if (!m) return 'No messages yet';
  if (m.deleted) return m.sender_id === myId ? '🚫 You deleted this message' : '🚫 This message was deleted';
  const who = m.sender_id === myId ? 'You: ' : c.type === 'GROUP' && m.sender_name ? `${m.sender_name}: ` : '';
  const body = m.file ? (m.body || (m.file.kind === 'image' ? '📷 Photo' : m.file.kind === 'video' ? '🎥 Video' : `📎 ${m.file.name}`)) : m.body;
  return who + body;
}

export default function ChatList() {
  const router = useRouter();
  const { user } = useAuth();
  const { conversations, loaded, connected, online, refresh, remove, leave } = useChat();
  const [tab, setTab] = useState<'DIRECT' | 'GROUP'>('DIRECT');
  const [q, setQ] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const unreadBy = (t: string) => conversations.filter((c) => c.type === t && c.unread).length;
  const shown = useMemo(() => conversations
    .filter((c) => c.type === tab && c.title.toLowerCase().includes(q.trim().toLowerCase())), [conversations, tab, q]);
  const recent = conversations.filter((c) => c.type === 'DIRECT').slice(0, 8);

  const del = (c: any) =>
    Alert.alert(deleteLabel(c), deleteText(c), [
      { text: 'Cancel', style: 'cancel' },
      { text: deleteLabel(c), style: 'destructive', onPress: async () => {
        try { await (c.type === 'GROUP' && !c.owner ? leave(c.id) : remove(c.id)); }
        catch (e: any) { Alert.alert('Could not delete', e?.response?.data?.message ?? 'Please try again.'); }
      } },
    ]);

  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      <Header title="Messages" sub={connected ? '● Live' : 'Connecting...'}
        right={<Pressable onPress={() => router.push('/chat/new' as any)} className="h-10 w-10 rounded-full bg-primary-soft items-center justify-center"><Ionicons name="create-outline" size={22} color="#2b8cee" /></Pressable>} />
      <View className="px-4 pt-3" style={{ gap: 12 }}>
        <SearchBox value={q} onChangeText={setQ} placeholder="Search teachers, parents..." />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingVertical: 4 }}>
          <Pressable onPress={() => router.push('/chat/new' as any)} className="items-center w-16">
            <View className="h-14 w-14 rounded-full bg-primary-soft items-center justify-center border-2 border-dashed border-primary"><Ionicons name="add" size={26} color="#2b8cee" /></View>
            <Text className="text-xs text-sub mt-1.5" numberOfLines={1}>New Chat</Text>
          </Pressable>
          {recent.map((c) => (
            <Pressable key={c.id} onPress={() => router.push(`/chat/${c.id}` as any)} className="items-center w-16">
              <Avatar name={c.title} size={56} online={!!online[c.other_user_id]} />
              <Text className="text-xs text-sub mt-1.5" numberOfLines={1}>{c.title.split(' ')[0]}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Segmented value={tab} onChange={setTab} items={[
          { value: 'DIRECT', label: `Private${unreadBy('DIRECT') ? ` (${unreadBy('DIRECT')})` : ''}` },
          { value: 'GROUP', label: `Groups${unreadBy('GROUP') ? ` (${unreadBy('GROUP')})` : ''}` },
        ]} />
      </View>
      {!loaded ? <Loading /> : (
        <FlatList
          className="mt-2"
          data={shown}
          keyExtractor={(c) => String(c.id)}
          refreshing={refreshing}
          onRefresh={async () => { setRefreshing(true); await refresh().catch(() => {}); setRefreshing(false); }}
          ListEmptyComponent={<Empty text={tab === 'GROUP' ? 'No groups yet.' : 'No conversations yet. Tap the pencil to start one.'} />}
          ListFooterComponent={shown.length ? <Muted className="text-center py-4 text-xs">Press and hold a chat to delete it</Muted> : undefined}
          renderItem={({ item: c }) => (
            <Pressable onPress={() => router.push(`/chat/${c.id}` as any)} onLongPress={() => del(c)} delayLongPress={400}
              className={`flex-row items-center pr-4 active:opacity-70 ${c.unread ? 'bg-primary-soft/60' : ''}`}>
              <View className={`w-1 self-stretch ${c.unread ? 'bg-primary' : ''}`} />
              <View className="p-4"><Avatar name={c.title} group={c.type === 'GROUP'} size={52} online={c.type === 'DIRECT' && !!online[c.other_user_id]} /></View>
              <View className="flex-1">
                <View className="flex-row justify-between items-center">
                  <T className="font-bold text-base flex-1" numberOfLines={1}>{c.title}</T>
                  <Text className={`text-xs ${c.unread ? 'text-primary font-bold' : 'text-sub'}`}>{when(c.last_message_at)}</Text>
                </View>
                <View className="flex-row justify-between items-center">
                  <Text className="flex-1 text-sm text-sub dark:text-sub-dark" numberOfLines={1}>{preview(c, user?.id)}</Text>
                  {c.unread ? (
                    <View className="min-w-[22px] h-[22px] rounded-full bg-primary items-center justify-center px-1.5 ml-2">
                      <Text className="text-[11px] font-bold text-white">{c.unread_mentions ? '@' : c.unread}</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}
