import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionSheetIOS, Alert, FlatList, Image, KeyboardAvoidingView, Modal, Platform, Pressable, TextInput, View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Avatar, Muted, Text } from '../../../components/ui';
import { Quote, Rich, SwipeReply, Ticks, Viewer, fileUrl, sizeText } from '../../../components/chatbits';
import { authHeader } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';
import { deleteLabel, deleteText, useChat } from '../../../lib/chat';

const PHOTO_MAX = 10 * 1024 * 1024, VIDEO_MAX = 25 * 1024 * 1024, DOC_MAX = 10 * 1024 * 1024;

function dayLabel(iso: string) {
  const d = new Date(iso); const t = new Date();
  if (d.toDateString() === t.toDateString()) return 'Today';
  const y = new Date(t); y.setDate(t.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function Thread() {
  const { id: raw } = useLocalSearchParams<{ id: string }>();
  const id = String(raw);
  const router = useRouter();
  const { user } = useAuth();
  const chat = useChat();
  const conv = chat.conversations.find((c) => c.id === id);
  const msgs = chat.messages[id] ?? [];
  const members = chat.members[id] ?? [];
  const receipts = chat.receipts[id] ?? {};
  const typingNames = Object.keys(chat.typing[id] ?? {}).filter((u) => u !== user?.id).map((u) => members.find((m: any) => m.user_id === u)?.name ?? 'Someone');
  const [text, setText] = useState('');
  const [reply, setReply] = useState<any>(null);
  const [file, setFile] = useState<any>(null);
  const [sheet, setSheet] = useState<any>(null);
  const [viewer, setViewer] = useState<any>(null);
  const [info, setInfo] = useState(false);
  const [busy, setBusy] = useState(false);
  const list = useRef<FlatList>(null);

  useEffect(() => { chat.open(id).catch(() => {}); /* eslint-disable-next-line */ }, [id]);

  const isGroup = conv?.type === 'GROUP';
  const mentionQ = /(?:^|\s)@(\w*)$/.exec(text)?.[1];
  const suggestions = isGroup && mentionQ !== undefined
    ? members.filter((m: any) => m.user_id !== user?.id && m.name.toLowerCase().includes(mentionQ.toLowerCase())).slice(0, 5) : [];
  const [mentions, setMentions] = useState<any[]>([]);

  const stateOf = (m: any): 'sent' | 'delivered' | 'read' => {
    const others = Object.entries(receipts).filter(([u]) => u !== user?.id).map(([, r]: any) => r);
    if (others.length && others.every((r: any) => r.read && new Date(r.read) >= new Date(m.created_at))) return 'read';
    if (others.length && others.every((r: any) => r.delivered && new Date(r.delivered) >= new Date(m.created_at))) return 'delivered';
    return 'sent';
  };

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/(app)/tabs/chat' as any));

  const send = async () => {
    if (!text.trim() && !file) return;
    setBusy(true);
    try {
      const used = mentions.filter((m) => text.includes(`@${m.name}`)).map((m) => m.user_id);
      await chat.send(id, { body: text.trim() || undefined, mentions: used, reply_to_id: reply?.id, file: file ?? undefined });
      setText(''); setReply(null); setFile(null); setMentions([]);
    } catch (e: any) { Alert.alert('Not sent', e?.response?.data?.message ?? 'Could not send the message'); } finally { setBusy(false); }
  };

  const pickMedia = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return Alert.alert('Permission needed', 'Allow photo access to attach pictures and videos.');
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images', 'videos'], quality: 0.8 });
    if (r.canceled) return;
    const a = r.assets[0];
    const isVideo = a.type === 'video';
    const ext = (a.uri.split('.').pop() ?? (isVideo ? 'mp4' : 'jpg')).toLowerCase();
    if (isVideo && !['mp4', 'mov', 'webm'].includes(ext)) return Alert.alert('Video not supported', 'Send videos as MP4, MOV or WebM.');
    if (a.fileSize && a.fileSize > (isVideo ? VIDEO_MAX : PHOTO_MAX)) return Alert.alert('Too big', isVideo ? 'Videos can be up to 25 MB.' : 'Photos can be up to 10 MB.');
    setFile({ uri: a.uri, name: a.fileName ?? `${isVideo ? 'video' : 'photo'}.${ext}`, mime: a.mimeType ?? (isVideo ? (ext === 'mov' ? 'video/quicktime' : `video/${ext}`) : `image/${ext === 'jpg' ? 'jpeg' : ext}`) });
  };
  const pickDoc = async () => {
    const r = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (r.canceled) return;
    const a = r.assets[0];
    if (a.size && a.size > DOC_MAX) return Alert.alert('Too big', 'Files can be up to 10 MB.');
    setFile({ uri: a.uri, name: a.name, mime: a.mimeType ?? 'application/octet-stream' });
  };
  const attach = () => Alert.alert('Attach', undefined, [
    { text: 'Photo or video', onPress: pickMedia }, { text: 'Document', onPress: pickDoc }, { text: 'Cancel', style: 'cancel' },
  ]);

  const openFile = async (m: any) => {
    try {
      const res = await FileSystem.downloadAsync(fileUrl(m.id), `${FileSystem.cacheDirectory}${m.id}_${m.file.name}`, { headers: authHeader() });
      await Sharing.shareAsync(res.uri, { mimeType: m.file.mime });
    } catch { Alert.alert('Download failed', 'Could not open this file.'); }
  };

  const jumpTo = (rid: string) => {
    const i = msgs.findIndex((m) => m.id === rid);
    if (i < 0) return Alert.alert('Older message', 'Scroll up to load earlier messages, then tap the quote again.');
    list.current?.scrollToIndex({ index: i, animated: true, viewPosition: 0.5 });
  };

  const del = async (m: any, scope: 'me' | 'all') => {
    setSheet(null);
    try { await chat.removeMessage(m.id, scope); } catch { Alert.alert('Could not delete', 'Please try again.'); }
  };

  const confirmDeleteChat = () =>
    Alert.alert(deleteLabel(conv!), deleteText(conv!), [
      { text: 'Cancel', style: 'cancel' },
      { text: deleteLabel(conv!), style: 'destructive', onPress: async () => {
        try { await (isGroup && !conv!.owner ? chat.leave(id) : chat.remove(id)); leave(); }
        catch { Alert.alert('Could not delete', 'Please try again.'); }
      } },
    ]);

  const sub = isGroup ? `${members.length} members` : chat.online[conv?.other_user_id] ? 'online' : '';
  const rows = useMemo(() => msgs, [msgs]);

  const renderItem = useCallback(({ item: m, index }: any) => {
    const mine = m.sender_id === user?.id;
    const next = rows[index + 1];
    const showDay = !next || new Date(next.created_at).toDateString() !== new Date(m.created_at).toDateString();
    return (
      <View>
        {showDay ? <View className="self-center my-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700"><Text className="text-xs font-semibold tracking-widest text-sub uppercase">{dayLabel(m.created_at)}</Text></View> : null}
        <SwipeReply onReply={() => !m.deleted && setReply(m)}>
          <Pressable onLongPress={() => setSheet(m)} delayLongPress={300} className={`px-3 ${mine ? 'items-end' : 'items-start'}`}>
            <View className={`max-w-[82%] rounded-3xl px-4 py-2.5 ${mine ? 'self-end bg-primary rounded-br-md' : 'self-start bg-slate-100 dark:bg-card-dark rounded-bl-md'} ${m.deleted ? 'opacity-60' : ''}`}>
              {isGroup && !mine ? <Text className="text-xs font-bold text-emerald-600 mb-0.5">{m.sender_name}</Text> : null}
              {m.deleted ? (
                <View className="flex-row items-center" style={{ gap: 6 }}>
                  <Ionicons name="ban" size={14} color={mine ? '#dbeafe' : '#94a3b8'} />
                  <Text className={`italic ${mine ? 'text-blue-100' : 'text-slate-500'}`}>{mine ? 'You deleted this message' : 'This message was deleted'}</Text>
                </View>
              ) : (
                <>
                  {m.reply ? <Quote r={m.reply} mine={mine} me={user?.id} onPress={() => jumpTo(m.reply.id)} /> : null}
                  {m.file?.kind === 'image' ? (
                    <Pressable onPress={() => setViewer(m)}><Image source={{ uri: fileUrl(m.id), headers: authHeader() }} style={{ width: 220, height: 220, borderRadius: 16, marginBottom: m.body ? 6 : 0 }} resizeMode="cover" /></Pressable>
                  ) : m.file?.kind === 'video' ? (
                    <Pressable onPress={() => setViewer(m)} style={{ width: 220, height: 160, borderRadius: 16, backgroundColor: '#1e293b', alignItems: 'center', justifyContent: 'center', marginBottom: m.body ? 6 : 0 }}>
                      <View style={{ height: 48, width: 48, borderRadius: 24, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="play" size={24} color="#fff" /></View>
                      <Text className="absolute bottom-1.5 left-2 text-xs text-white">{sizeText(m.file.size)}</Text>
                    </Pressable>
                  ) : m.file ? (
                    <Pressable onPress={() => openFile(m)} className={`flex-row items-center rounded-lg p-2 mb-1 ${mine ? 'bg-white/15' : 'bg-slate-100 dark:bg-slate-700'}`}>
                      <Ionicons name="document-text" size={26} color={mine ? '#fff' : '#2563eb'} />
                      <View className="ml-2 flex-1">
                        <Text className={`font-medium ${mine ? 'text-white' : 'text-slate-900 dark:text-white'}`} numberOfLines={1}>{m.file.name}</Text>
                        <Text className={`text-xs ${mine ? 'text-blue-100' : 'text-slate-500'}`}>{sizeText(m.file.size)}</Text>
                      </View>
                    </Pressable>
                  ) : null}
                  {m.body ? <Rich m={m} mine={mine} /> : null}
                </>
              )}
              <View className="flex-row items-center self-end mt-0.5" style={{ gap: 4 }}>
                <Text className={`text-[10px] ${mine ? 'text-blue-100' : 'text-slate-400'}`}>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                {mine && !m.deleted ? <Ticks state={stateOf(m)} mine /> : null}
              </View>
            </View>
          </Pressable>
        </SwipeReply>
        <View style={{ height: 6 }} />
      </View>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, user, receipts, isGroup]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-card dark:bg-background-dark">
      <View style={{ paddingTop: 44 }} className="bg-card dark:bg-card-dark px-3 pb-3 flex-row items-center border-b border-slate-100 dark:border-slate-800">
        <Pressable onPress={() => leave()} hitSlop={8} className="h-10 w-10 items-center justify-center"><Ionicons name="chevron-back" size={26} color="#2b8cee" /></Pressable>
        <Pressable onPress={() => isGroup && setInfo(true)} className="flex-1 items-center">
          <Text className="text-lg font-bold text-main dark:text-main-dark" numberOfLines={1}>{conv?.title ?? 'Chat'}</Text>
          {typingNames.length ? <Text className="text-xs font-medium text-green-500" numberOfLines={1}>{typingNames[0]} is typing...</Text>
            : sub ? <Text className={`text-xs font-medium ${sub === 'online' ? 'text-green-500' : 'text-sub'}`} numberOfLines={1}>{sub}</Text> : null}
        </Pressable>
        {isGroup ? <Pressable onPress={() => setInfo(true)} hitSlop={8} className="h-10 w-10 items-center justify-center"><Ionicons name="information-circle" size={24} color="#0d141b" /></Pressable>
          : <Pressable onPress={confirmDeleteChat} hitSlop={8} className="h-10 w-10 items-center justify-center"><Ionicons name="trash-outline" size={22} color="#0d141b" /></Pressable>}
      </View>

      <FlatList ref={list} inverted data={rows} keyExtractor={(m) => String(m.id)} renderItem={renderItem}
        contentContainerStyle={{ padding: 12, gap: 0 }} keyboardShouldPersistTaps="handled"
        onEndReached={() => chat.hasMore[id] && chat.loadOlder(id).catch(() => {})} onEndReachedThreshold={0.3}
        onScrollToIndexFailed={() => {}} />

      {suggestions.length ? (
        <View className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
          {suggestions.map((m: any) => (
            <Pressable key={m.user_id} className="flex-row items-center px-4 py-2.5"
              onPress={() => { setText(text.replace(/@\w*$/, `@${m.name} `)); setMentions((x) => [...x, m]); }}>
              <Avatar name={m.name} size={28} /><Text className="ml-3 text-slate-900 dark:text-white">{m.name}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {reply ? (
        <View className="flex-row items-center bg-white dark:bg-slate-800 px-4 py-2 border-t border-slate-200 dark:border-slate-700">
          <View className="flex-1 border-l-4 border-emerald-500 pl-3">
            <Text className="text-xs font-bold text-emerald-600" numberOfLines={1}>{reply.sender_id === user?.id ? 'You' : reply.sender_name}</Text>
            <Text className="text-xs text-slate-600 dark:text-slate-300" numberOfLines={1}>{reply.file ? `${reply.file.kind === 'image' ? '📷 ' : reply.file.kind === 'video' ? '🎥 ' : '📎 '}${reply.body || (reply.file.kind === 'image' ? 'Photo' : reply.file.kind === 'video' ? 'Video' : reply.file.name)}` : reply.body}</Text>
          </View>
          <Pressable onPress={() => setReply(null)} hitSlop={8}><Ionicons name="close-circle" size={22} color="#94a3b8" /></Pressable>
        </View>
      ) : null}

      {file ? (
        <View className="flex-row items-center bg-white dark:bg-slate-800 px-4 py-2 border-t border-slate-200 dark:border-slate-700">
          {file.mime.startsWith('image/') ? <Image source={{ uri: file.uri }} style={{ width: 44, height: 44, borderRadius: 8 }} />
            : <Ionicons name={file.mime.startsWith('video/') ? 'videocam' : 'document'} size={28} color={file.mime.startsWith('video/') ? '#00a884' : '#2563eb'} />}
          <Text className="flex-1 mx-3 text-slate-700 dark:text-slate-200" numberOfLines={1}>{file.name}</Text>
          <Pressable onPress={() => setFile(null)} hitSlop={8}><Ionicons name="close-circle" size={22} color="#94a3b8" /></Pressable>
        </View>
      ) : null}

      <View className="flex-row items-end px-3 pt-2 bg-card dark:bg-card-dark border-t border-slate-100 dark:border-slate-800" style={{ gap: 8, paddingBottom: 12 }}>
        <Pressable onPress={attach} className="h-11 w-11 rounded-full bg-slate-100 dark:bg-background-dark items-center justify-center"><Ionicons name="add" size={26} color="#4c739a" /></Pressable>
        <TextInput value={text} onChangeText={(v) => { setText(v); chat.sendTyping(id); }} multiline placeholder={isGroup ? 'Message (type @ to tag)' : 'Message'} placeholderTextColor="#94a3b8"
          style={{ maxHeight: 120, fontFamily: 'Lexend_400Regular' }}
          className="flex-1 min-h-[44px] rounded-3xl bg-slate-100 dark:bg-background-dark px-4 py-2.5 text-base text-main dark:text-main-dark" />
        <Pressable onPress={send} disabled={busy || (!text.trim() && !file)} className={`h-11 w-11 rounded-full bg-primary items-center justify-center ${busy || (!text.trim() && !file) ? 'opacity-50' : ''}`}>
          <Ionicons name="send" size={20} color="#fff" />
        </Pressable>
      </View>

      <Modal visible={!!sheet} transparent animationType="fade" onRequestClose={() => setSheet(null)}>
        <Pressable className="flex-1 bg-black/40 justify-end" onPress={() => setSheet(null)}>
          <View className="bg-card dark:bg-card-dark rounded-t-3xl p-3" style={{ paddingBottom: 24 }}>
            {!sheet?.deleted ? <Pressable onPress={() => { setReply(sheet); setSheet(null); }} className="flex-row items-center px-4 py-3.5"><Ionicons name="arrow-undo" size={22} color="#2b8cee" /><Text className="ml-4 text-base text-main dark:text-main-dark">Reply</Text></Pressable> : null}
            <Pressable onPress={() => del(sheet, 'me')} className="flex-row items-center px-4 py-3.5"><Ionicons name="trash-outline" size={22} color="#4c739a" /><Text className="ml-4 text-base text-main dark:text-main-dark">Delete for me</Text></Pressable>
            {sheet?.sender_id === user?.id && !sheet?.deleted ? <Pressable onPress={() => Alert.alert('Delete for everyone?', 'This message will be removed for everyone in the chat.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => del(sheet, 'all') }])} className="flex-row items-center px-4 py-3.5"><Ionicons name="trash" size={22} color="#dc2626" /><Text className="ml-4 text-base text-red-600">Delete for everyone</Text></Pressable> : null}
            <Pressable onPress={() => setSheet(null)} className="px-4 py-3.5"><Text className="text-base text-sub">Cancel</Text></Pressable>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={info} transparent animationType="slide" onRequestClose={() => setInfo(false)}>
        <Pressable className="flex-1 bg-black/40 justify-end" onPress={() => setInfo(false)}>
          <View className="bg-card dark:bg-card-dark rounded-t-3xl p-4" style={{ maxHeight: '70%' }}>
            <Text className="font-bold text-lg text-main dark:text-main-dark mb-2">{conv?.title ?? 'Group'}</Text>
            <Muted className="mb-2">{members.length} members</Muted>
            {members.map((m: any) => (
              <View key={m.user_id} className="flex-row items-center py-2">
                <Avatar name={m.name} size={36} online={!!chat.online[m.user_id]} />
                <Text className="ml-3 flex-1 text-main dark:text-main-dark">{m.name}{m.user_id === user?.id ? ' (you)' : ''}</Text>
                <Text className={`text-xs ${chat.online[m.user_id] ? 'text-green-500' : 'text-sub'}`}>{chat.online[m.user_id] ? '● online' : ''}</Text>
              </View>
            ))}
            <Pressable onPress={() => { setInfo(false); confirmDeleteChat(); }} className="px-4 py-3.5 mt-2"><Text className="text-base text-red-600 font-semibold">{conv ? deleteLabel(conv) : 'Leave group'}</Text></Pressable>
            <Pressable onPress={() => setInfo(false)} className="px-4 py-3"><Text className="text-base text-sub">Close</Text></Pressable>
          </View>
        </Pressable>
      </Modal>

      {viewer ? <Viewer msg={viewer} onClose={() => setViewer(null)} /> : null}
    </KeyboardAvoidingView>
  );
}
