import '../global.css';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Slot, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold, Lexend_700Bold, useFonts,
} from '@expo-google-fonts/lexend';
import { AuthProvider, useAuth } from '../lib/auth';
import { NotifProvider } from '../lib/notifs';
import { ChatProvider } from '../lib/chat';
import { registerForPush } from '../lib/push';

/** Register for push once signed in, and open the right screen when a notification is tapped. */
function PushBridge() {
  const { user } = useAuth();
  const router = useRouter();
  useEffect(() => { if (user) registerForPush(); }, [user]);
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const d: any = r.notification.request.content.data ?? {};
      if (d.conversation_id) router.push(`/chat/${d.conversation_id}` as any);
      else router.push('/notifications' as any);
    });
    return () => sub.remove();
  }, [router]);
  return null;
}

export default function Root() {
  const [loaded] = useFonts({ Lexend_400Regular, Lexend_500Medium, Lexend_600SemiBold, Lexend_700Bold });
  if (!loaded) {
    return <View className="flex-1 items-center justify-center bg-background"><ActivityIndicator color="#2b8cee" /></View>;
  }
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <NotifProvider>
            <ChatProvider>
              <PushBridge />
              <StatusBar style="auto" />
              <Slot />
            </ChatProvider>
          </NotifProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
