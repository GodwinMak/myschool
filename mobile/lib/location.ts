import * as Location from 'expo-location';
import * as Device from 'expo-device';
import { storage } from './api';

/** Current GPS fix; refuses mocked locations so sign-in cannot be faked. */
export async function getHere() {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== 'granted') throw new Error('Allow location access in Settings to do this.');
  if (!(await Location.hasServicesEnabledAsync())) throw new Error('Turn on Location services on your phone.');
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  if ((pos as any).mocked) throw new Error('A fake GPS location was detected. Turn it off and try again.');
  return { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy };
}

/** Stable id for this phone so the API can bind a teacher to one device. */
export async function deviceInfo() {
  let id = await storage.get('device_id');
  if (!id) { id = `d-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`; await storage.set('device_id', id); }
  return { device_id: id, device_name: Device.deviceName ?? Device.modelName ?? 'Android phone', platform: 'android' };
}
