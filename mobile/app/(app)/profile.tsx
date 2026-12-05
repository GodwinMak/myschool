import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, ErrorBox, H, IconBtn, Input, Loading, Screen } from '../../components/ui';
import { api, errText } from '../../lib/api';
import { useAuth } from '../../lib/auth';

export default function Profile() {
  const router = useRouter();
  const { user, setName } = useAuth();
  const [loaded, setLoaded] = useState(false);
  const [f, setF] = useState({ first_name: '', middle_name: '', last_name: '', phone: '' });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ current_password: '', new_password: '', again: '' });
  const [pwErr, setPwErr] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    api.get('/api/user/me').then((r) => {
      const d = r.data;
      setF({ first_name: d.first_name ?? '', middle_name: d.middle_name ?? '', last_name: d.last_name ?? '', phone: d.phone ?? '' });
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);

  const save = async () => {
    setSaving(true); setErr('');
    try {
      await api.patch('/api/user/me', f);
      await setName(f);
      Alert.alert('Saved', 'Your profile was updated.');
    } catch (e) { setErr(errText(e, 'Could not save')); } finally { setSaving(false); }
  };

  const changePw = async () => {
    setPwErr('');
    if (pw.new_password.length < 8) return setPwErr('The new password must be at least 8 characters.');
    if (pw.new_password !== pw.again) return setPwErr('The two new passwords do not match.');
    setPwBusy(true);
    try {
      await api.patch('/api/user/me/password', { current_password: pw.current_password, new_password: pw.new_password });
      setPw({ current_password: '', new_password: '', again: '' });
      Alert.alert('Done', 'Your password was changed.');
    } catch (e) { setPwErr(errText(e, 'Could not change the password')); } finally { setPwBusy(false); }
  };

  return (
    <Screen title="My profile" left={<IconBtn name="arrow-back" onPress={() => router.back()} />}>
      {!loaded ? <Loading /> : (
        <>
          <Card className="p-4" style={{ gap: 12 }}>
            {err ? <ErrorBox text={err} /> : null}
            <Input label="First name" value={f.first_name} onChangeText={(v) => setF({ ...f, first_name: v })} />
            <Input label="Middle name" value={f.middle_name} onChangeText={(v) => setF({ ...f, middle_name: v })} />
            <Input label="Last name" value={f.last_name} onChangeText={(v) => setF({ ...f, last_name: v })} />
            <Input label="Phone" value={f.phone} keyboardType="phone-pad" onChangeText={(v) => setF({ ...f, phone: v })} />
            <Button title="Save changes" onPress={save} loading={saving} />
          </Card>
          <H>Change password</H>
          <Card className="p-4" style={{ gap: 12 }}>
            {pwErr ? <ErrorBox text={pwErr} /> : null}
            <Input label="Current password" secureTextEntry autoCapitalize="none" value={pw.current_password} onChangeText={(v) => setPw({ ...pw, current_password: v })} />
            <Input label="New password" secureTextEntry autoCapitalize="none" value={pw.new_password} onChangeText={(v) => setPw({ ...pw, new_password: v })} />
            <Input label="Repeat new password" secureTextEntry autoCapitalize="none" value={pw.again} onChangeText={(v) => setPw({ ...pw, again: v })} />
            <Button title="Change password" variant="outline" onPress={changePw} loading={pwBusy} />
          </Card>
        </>
      )}
    </Screen>
  );
}
