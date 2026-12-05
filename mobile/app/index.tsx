import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../lib/auth';

export default function Index() {
  const { user, ready } = useAuth();
  if (!ready) return <View className="flex-1 items-center justify-center bg-background"><ActivityIndicator color="#2b8cee" /></View>;
  return <Redirect href={user ? '/(app)/tabs/home' : '/login'} />;
}
