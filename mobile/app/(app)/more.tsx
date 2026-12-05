import React from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as Updates from 'expo-updates';
import { Avatar, Button, Card, Divided, Muted, Row, Screen, T, Text } from '../../components/ui';
import { displayName, useAuth } from '../../lib/auth';
import { useNotifs } from '../../lib/notifs';
import { View } from 'react-native';

export default function More() {
  const { user, logout, isParent, can } = useAuth();
  const { unread } = useNotifs();
  const router = useRouter();
  const go = (p: string) => () => router.push(p as any);

  const checkUpdate = async () => {
    try {
      const r = await Updates.checkForUpdateAsync();
      if (!r.isAvailable) return Alert.alert('Up to date', 'You already have the latest version.');
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    } catch (e: any) {
      Alert.alert('Updates', e?.message ?? 'Could not check for updates.');
    }
  };

  const confirmOut = () =>
    Alert.alert('Sign out', 'Do you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => logout() },
    ]);

  return (
    <Screen title="More">
      <Card className="p-4 flex-row items-center">
        <Avatar name={displayName(user)} size={56} />
        <View className="ml-3 flex-1">
          <T className="font-bold text-lg" numberOfLines={1}>{displayName(user) || 'Account'}</T>
          <Muted>{user?.role}{user?.school?.name ? ` · ${user.school.name}` : user?.school_name ? ` · ${user.school_name}` : ''}</Muted>
        </View>
      </Card>
      <Card>
        <Divided>
          <Row icon="notifications" title="Notifications" sub={unread ? `${unread} unread` : undefined} onPress={go('/notifications')} />
          <Row icon="megaphone" title="Announcements" onPress={go('/announcements')} />
          <Row icon="calendar" title="School calendar" onPress={go('/calendar')} />
          {can('see_users') ? <Row icon="people" title="Staff & parents" onPress={go('/people')} /> : null}
          {can('see_classes') ? <Row icon="grid" title="Classes" onPress={go('/classes')} /> : null}
          {can('see_subjects') ? <Row icon="library" title="Subjects & teachers" onPress={go('/subjects')} /> : null}
          {can('see_finance') ? <Row icon="cash" title="Finance" onPress={go('/finance')} /> : null}
          {isParent ? <Row icon="calendar" title="Child attendance" onPress={go('/child-attendance')} /> : null}
        </Divided>
      </Card>
      <Card>
        <Divided>
          <Row icon="cloud-download" title="Check for updates" onPress={checkUpdate} />
          <Row icon="person-circle" title="My profile & password" onPress={go('/profile')} />
        </Divided>
      </Card>
      <Button title="Sign out" variant="outline" onPress={confirmOut} />
    </Screen>
  );
}
