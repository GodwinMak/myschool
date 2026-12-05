import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { IconBtn, Screen, Text } from '../../components/ui';
import { ParentDashboard, RecentChat, StaffDashboard, Upcoming, greet } from '../../components/dashboard';
import { displayName, useAuth } from '../../lib/auth';

export default function Home() {
  const { user, isParent, isAdmin } = useAuth();
  const router = useRouter();
  const name = displayName(user);
  const first = (user?.first_name ?? user?.profile?.first_name ?? name.split(' ')[0]) || '';
  const school = user?.school?.name ?? user?.school_name;
  return (
    <Screen
      title={isParent ? 'Dashboard' : isAdmin ? 'Admin Dashboard' : 'Dashboard'}
      headerSub={school}
      right={<IconBtn name="notifications-outline" onPress={() => router.push('/notifications' as any)} />}
    >
      {isParent ? (
        <>
          <View>
            <Text className="text-base text-sub dark:text-sub-dark">{greet()}</Text>
            <Text className="text-3xl font-bold text-main dark:text-main-dark mt-0.5">{name || 'Welcome'}</Text>
          </View>
          <RecentChat />
          <ParentDashboard />
        </>
      ) : (
        <>
          <View>
            <Text className="text-base text-sub dark:text-sub-dark">Here's what's happening today.</Text>
            <Text className="text-3xl font-bold text-main dark:text-main-dark mt-0.5">Jambo, {first || 'there'}</Text>
          </View>
          <StaffDashboard />
          <RecentChat />
        </>
      )}
      <Upcoming />
    </Screen>
  );
}
