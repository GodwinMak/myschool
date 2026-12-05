import { Redirect } from 'expo-router';

/** The bundle registers an `academic` route; its screen is the students lookup. (Unverified: see README.) */
export default function Academic() {
  return <Redirect href="/(app)/tabs/students" />;
}
