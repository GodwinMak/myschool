import React from 'react';
import { Pressable, View, useColorScheme } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './ui';
import { useAuth } from '../lib/auth';
import { useChat } from '../lib/chat';

type Tab = { key: string; title: string; icon: any; path: string };

/**
 * The one bottom bar for the whole signed-in area. It sits under the stack, so it stays visible on
 * every screen (Classes, Finance, Announcements, ...) and not just on the five tab screens.
 * Detail screens highlight nothing, like hidden tabs did in the original.
 */
export function BottomBar() {
  const { isParent, can } = useAuth();
  const { unreadTotal } = useChat();
  const router = useRouter();
  const path = usePathname();
  const dark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();

  // The conversation screen has its own composer, so the bar steps aside there.
  if (/^\/chat\/[^/]+/.test(path)) return null;

  const tabs: Tab[] = [{ key: 'home', title: 'Home', icon: 'home', path: '/tabs/home' }];
  if (isParent) {
    tabs.push({ key: 'fees', title: 'Fees', icon: 'wallet', path: '/tabs/fees' });
    tabs.push({ key: 'reports', title: 'Reports', icon: 'document-text', path: '/tabs/reports' });
  } else {
    if (can('see_users')) tabs.push({ key: 'students', title: 'Students', icon: 'school', path: '/tabs/students' });
    tabs.push({ key: 'attendance', title: 'Attendance', icon: 'calendar', path: '/tabs/attendance' });
  }
  tabs.push({ key: 'chat', title: 'Chat', icon: 'chatbubbles', path: '/tabs/chat' });
  tabs.push({ key: 'more', title: 'More', icon: 'menu', path: '/tabs/more' });

  const active = (t: Tab) => path === t.path || path === t.path.replace('/tabs', '') || (t.key === 'chat' && path === '/chat');

  return (
    <View
      className="flex-row bg-card dark:bg-card-dark border-t border-slate-100 dark:border-slate-800"
      style={{ paddingTop: 8, paddingBottom: insets.bottom + 6 }}
    >
      {tabs.map((t) => {
        const on = active(t);
        const color = on ? '#2b8cee' : '#94a3b8';
        return (
          <Pressable key={t.key} onPress={() => router.navigate(t.path as any)} className="flex-1 items-center" hitSlop={4}>
            <View>
              <Ionicons name={t.icon} size={28} color={color} />
              {t.key === 'chat' && unreadTotal > 0 ? (
                <View className="absolute -top-1 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 items-center justify-center">
                  <Text className="text-white text-[10px] font-bold">{unreadTotal > 99 ? '99+' : unreadTotal}</Text>
                </View>
              ) : null}
            </View>
            <Text className="mt-1" numberOfLines={1} style={{ fontSize: 13, color, fontFamily: 'Lexend_500Medium' }}>{t.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
