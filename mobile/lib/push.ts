import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { api, storage } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false,
    shouldShowBanner: true, shouldShowList: true,
  }),
});

/** Ask permission, create Android channels, and send the Expo push token to the API. */
export async function registerForPush() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('alerts', {
        name: 'Announcements & event reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
      });
      await Notifications.setNotificationChannelAsync('chat', {
        name: 'Chat messages',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return;
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await storage.set('push_token', token);
    await api.post('/api/chat/push-token', { token, platform: 'android' });
  } catch (e) {
    console.log('push registration skipped:', e);
  }
}

/** Tell the API to stop sending pushes to this device (called on logout). */
export async function unregisterPush() {
  const token = await storage.get('push_token');
  if (!token) return;
  await api.delete('/api/chat/push-token', { data: { token } }).catch(() => {});
  await storage.del('push_token').catch(() => {});
}
