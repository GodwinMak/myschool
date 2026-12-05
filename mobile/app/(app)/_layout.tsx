import { ActivityIndicator, View } from 'react-native';
import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../lib/auth';
import { BottomBar } from '../../components/BottomBar';

/** Signed-in area: a stack of screens with one bottom bar underneath, so the bar is on every screen. */
export default function Gate() {
  const { user, ready } = useAuth();
  if (!ready) return <View className="flex-1 items-center justify-center bg-background"><ActivityIndicator color="#2b8cee" /></View>;
  if (!user) return <Redirect href="/login" />;
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>
      <BottomBar />
    </View>
  );
}
