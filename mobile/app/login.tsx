import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, ErrorBox, Input, Text } from '../components/ui';
import { errText, Role, useAuth } from '../lib/auth';

const ROLES: { key: Role; label: string; icon: any }[] = [
  { key: 'ADMIN', label: 'Admin', icon: 'shield-checkmark' },
  { key: 'TEACHER', label: 'Teacher', icon: 'easel' },
  { key: 'PARENT', label: 'Parent', icon: 'people' },
];

export default function Login() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState<Role>('PARENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Redirect href="/(app)/home" />;

  const submit = async () => {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setBusy(true); setError('');
    try {
      await login(email, password, role);
      router.replace('/(app)/tabs/home');
    } catch (e) {
      setError(errText(e, 'Sign in failed. Please try again.'));
    } finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: 64, paddingBottom: 40, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
        <View
          className="rounded-3xl bg-card dark:bg-card-dark p-6"
          style={{ shadowColor: '#0f2744', shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 4, gap: 20 }}
        >
          <View className="items-center">
            <View className="h-20 w-20 rounded-2xl bg-primary-soft items-center justify-center">
              <Ionicons name="school" size={44} color="#2b8cee" />
            </View>
            <Text className="text-3xl font-bold text-main dark:text-main-dark mt-4">MYSCHOOL</Text>
            <Text className="text-sub dark:text-sub-dark mt-1">School Management System</Text>
          </View>

          <Text className="text-lg font-bold text-main dark:text-main-dark text-center">Who is logging in today?</Text>
          <View className="flex-row" style={{ gap: 10 }}>
            {ROLES.map((r) => {
              const on = r.key === role;
              return (
                <Pressable key={r.key} onPress={() => setRole(r.key)}
                  className={`flex-1 items-center py-4 rounded-2xl border-2 ${on ? 'border-primary bg-primary-soft' : 'border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-background-dark'}`}>
                  {on ? (
                    <View className="absolute -top-2.5 right-1 bg-primary rounded-full px-2 py-0.5">
                      <Text className="text-[10px] font-bold text-white">Selected</Text>
                    </View>
                  ) : null}
                  <Ionicons name={r.icon} size={26} color={on ? '#2b8cee' : '#94a3b8'} />
                  <Text className={`mt-2 font-semibold ${on ? 'text-main' : 'text-sub'}`}>{r.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {error ? <ErrorBox text={error} /> : null}

          <Input label="Email Address" icon="mail" value={email} onChangeText={setEmail} autoCapitalize="none"
            keyboardType="email-address" autoComplete="email" placeholder="enter@school.edu" />
          <Input label="Password" icon="lock-closed" value={password} onChangeText={setPassword} secureTextEntry={!show}
            autoCapitalize="none" placeholder="Your password" onSubmitEditing={submit}
            right={<Pressable onPress={() => setShow((s) => !s)} hitSlop={8}><Ionicons name={show ? 'eye-off' : 'eye'} size={20} color="#94a3b8" /></Pressable>} />
          <Button title="Log In" icon="arrow-forward" onPress={submit} loading={busy} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
