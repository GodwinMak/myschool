import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../lib/auth';
import { useChat } from '../../../lib/chat';

type Icon = React.ComponentProps<typeof Ionicons>['name'];
const icon = (name: Icon) => ({ color }: { color: any; size: number }) => <Ionicons name={name} size={28} color={color} />;
const hidden = { href: null } as const;

/** Bottom tabs: Home, Fees, Reports, Students, Attendance, Chat, More.
 *  Detail screens (announcements, finance, ...) live outside this group, in the parent stack. */
export default function TabsLayout() {
  const { isParent, can } = useAuth();
  const { unreadTotal } = useChat();
  return (
    <Tabs backBehavior="history" tabBar={() => null} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="fees" options={isParent ? { title: 'Fees', tabBarIcon: icon('wallet') } : hidden} />
      <Tabs.Screen name="reports" options={isParent ? { title: 'Reports', tabBarIcon: icon('document-text') } : hidden} />
      <Tabs.Screen name="students" options={!isParent && can('see_users') ? { title: 'Students', tabBarIcon: icon('school') } : hidden} />
      <Tabs.Screen name="attendance" options={isParent ? hidden : { title: 'Attendance', tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat', tabBarIcon: icon('chatbubbles'), tabBarBadge: unreadTotal > 0 ? (unreadTotal > 99 ? '99+' : unreadTotal) : undefined }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('menu') }} />
    </Tabs>
  );
}
