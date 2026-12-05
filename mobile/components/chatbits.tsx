import React, { useRef } from 'react';
import { Animated, Image, Modal, PanResponder, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Text } from './ui';
import { authHeader, BASE_URL } from '../lib/api';

export const fileUrl = (messageId: string) => `${BASE_URL}/api/chat/messages/${messageId}/file`;
export const sizeText = (b?: number) => (b == null ? '' : b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

/** Message text with @mentions highlighted. */
export function Rich({ m, mine }: { m: any; mine: boolean }) {
  const names: string[] = (m.mentions ?? []).map((x: any) => `@${x.name}`);
  const base = mine ? 'text-white' : 'text-main dark:text-main-dark';
  if (!names.length) return <Text className={base}>{m.body}</Text>;
  const re = new RegExp(`(${names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  return (
    <Text className={base}>
      {String(m.body).split(re).map((p, i) => names.includes(p)
        ? <Text key={i} className={`font-bold ${mine ? 'text-yellow-200' : 'text-primary'}`}>{p}</Text> : <Text key={i} className={base}>{p}</Text>)}
    </Text>
  );
}

/** The quoted message shown inside a reply. */
export function Quote({ r, mine, me, onPress }: { r: any; mine: boolean; me?: string; onPress?: () => void }) {
  const who = r.sender_id === me ? 'You' : r.sender_name;
  const text = r.deleted ? '🚫 This message was deleted'
    : `${r.file_kind === 'image' ? '📷 ' : r.file_kind === 'video' ? '🎥 ' : r.file_name ? '📎 ' : ''}${r.body || (r.file_kind === 'image' ? 'Photo' : r.file_kind === 'video' ? 'Video' : r.file_name ?? '')}`;
  return (
    <Pressable onPress={onPress} className={`rounded-xl mb-1.5 px-2.5 py-1.5 border-l-4 ${mine ? 'bg-white/20 border-white/80' : 'bg-black/5 dark:bg-white/10 border-emerald-500'}`}>
      <Text className={`text-xs font-bold ${mine ? 'text-white' : 'text-emerald-600'}`} numberOfLines={1}>{who}</Text>
      <Text className={`text-xs ${mine ? 'text-blue-50' : 'text-slate-600 dark:text-slate-300'}`} numberOfLines={1}>{text}</Text>
    </Pressable>
  );
}

/** Swipe a bubble to the right to reply. */
export function SwipeReply({ onReply, children }: { onReply: () => void; children: React.ReactNode }) {
  const x = useRef(new Animated.Value(0)).current;
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dx > 12 && Math.abs(g.dy) < 12,
    onPanResponderMove: (_, g) => x.setValue(Math.max(0, Math.min(g.dx, 64))),
    onPanResponderRelease: (_, g) => {
      if (g.dx > 48) onReply();
      Animated.spring(x, { toValue: 0, useNativeDriver: true, bounciness: 8 }).start();
    },
    onPanResponderTerminate: () => Animated.spring(x, { toValue: 0, useNativeDriver: true }).start(),
  })).current;
  const op = x.interpolate({ inputRange: [0, 48], outputRange: [0, 1], extrapolate: 'clamp' });
  return (
    <View {...pan.panHandlers}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 8, top: 0, bottom: 0, justifyContent: 'center', opacity: op }}>
        <Ionicons name="arrow-undo" size={22} color="#2b8cee" />
      </Animated.View>
      <Animated.View style={{ transform: [{ translateX: x }] }}>{children}</Animated.View>
    </View>
  );
}

export function Ticks({ state, mine }: { state: 'sent' | 'delivered' | 'read'; mine: boolean }) {
  return <Ionicons name={state === 'sent' ? 'checkmark' : 'checkmark-done'} size={14} color={state === 'read' ? '#7dd3fc' : '#dbeafe'} />;
}

function VideoBox({ uri }: { uri: string }) {
  const player = useVideoPlayer({ uri, headers: authHeader() } as any, (p) => p.play());
  return <VideoView player={player} style={{ width: '100%', height: '100%' }} contentFit="contain" nativeControls />;
}

/** Full-screen photo/video viewer with a share (save) button. */
export function Viewer({ msg, onClose }: { msg: any; onClose: () => void }) {
  const save = async () => {
    try {
      const dest = `${FileSystem.cacheDirectory}${msg.id}_${msg.file.name}`;
      const res = await FileSystem.downloadAsync(fileUrl(msg.id), dest, { headers: authHeader() });
      await Sharing.shareAsync(res.uri, { mimeType: msg.file.mime });
    } catch { /* surfaced by caller if needed */ }
  };
  return (
    <Modal visible={!!msg} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 bg-black">
        <View className="flex-row items-center px-4 pt-12 pb-3">
          <Text className="flex-1 text-white" numberOfLines={1}>{msg?.file?.name}</Text>
          <Pressable onPress={save} hitSlop={8} className="mr-5"><Ionicons name="share-outline" size={24} color="#fff" /></Pressable>
          <Pressable onPress={onClose} hitSlop={8}><Ionicons name="close" size={26} color="#fff" /></Pressable>
        </View>
        <View className="flex-1 items-center justify-center">
          {msg?.file?.kind === 'video' ? <VideoBox uri={fileUrl(msg.id)} />
            : msg ? <Image source={{ uri: fileUrl(msg.id), headers: authHeader() }} style={{ width: '100%', height: '100%' }} resizeMode="contain" /> : null}
        </View>
      </View>
    </Modal>
  );
}
