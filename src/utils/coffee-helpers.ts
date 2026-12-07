import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export const OUTLET_INFO = {
  name: 'Kedai Kopi Senja Malang',
  address: 'Jl. Raya Tlogomas No. 246, Malang',
  latitude: -7.921086,
  longitude: 112.5992,
};

export const PROMO_CODE = 'SENJA20';

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

export function formatFileSize(bytes?: number): string {
  if (bytes === undefined || bytes === null) {
    return 'Tidak diketahui';
  }
  if (bytes < 1024) {
    return `${bytes} bytes`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB (${bytes} bytes)`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB (${bytes} bytes)`;
}

export async function triggerImpact(
  style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Medium
): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    await Haptics.impactAsync(style);
  } catch {
  }
}

export async function triggerNotification(
  type: Haptics.NotificationFeedbackType = Haptics.NotificationFeedbackType.Success
): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    await Haptics.notificationAsync(type);
  } catch {
  }
}
