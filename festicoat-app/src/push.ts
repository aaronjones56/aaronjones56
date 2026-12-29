import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { API_URL, EAS_PROJECT_ID } from './config';

export type NewsItem = { id: string; title: string; body: string; sentAt: string };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const TOKEN_KEY = 'festicoat.pushToken';
const INBOX_KEY = 'festicoat.inbox';

/** Demande la permission, récupère le jeton Expo Push et l'enregistre sur le serveur. */
export async function registerForPush(): Promise<{ ok: boolean; reason?: string; token?: string }> {
  if (!Device.isDevice) return { ok: false, reason: 'Les notifications nécessitent un vrai téléphone.' };

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Actus du festival',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#C8102E',
    });
  }

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return { ok: false, reason: 'Notifications refusées dans les réglages du téléphone.' };

  if (!EAS_PROJECT_ID || EAS_PROJECT_ID.startsWith('REMPLACER')) {
    return { ok: false, reason: 'Projet EAS non configuré (voir README).' };
  }
  const token = (await Notifications.getExpoPushTokenAsync({ projectId: EAS_PROJECT_ID })).data;

  const last = await AsyncStorage.getItem(TOKEN_KEY);
  if (last !== token && API_URL && !API_URL.includes('REMPLACER')) {
    const res = await fetch(`${API_URL}/api/devices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, platform: Platform.OS }),
    });
    if (!res.ok) return { ok: false, reason: 'Serveur injoignable, nouvel essai plus tard.' };
  }
  await AsyncStorage.setItem(TOKEN_KEY, token);
  return { ok: true, token };
}

export async function pushEnabled(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted' && !!(await AsyncStorage.getItem(TOKEN_KEY));
}

/** Historique des actus : serveur d'abord, copie locale en secours (hors-ligne). */
export async function loadNews(): Promise<NewsItem[]> {
  try {
    if (API_URL && !API_URL.includes('REMPLACER')) {
      const res = await fetch(`${API_URL}/api/news`);
      if (res.ok) {
        const items: NewsItem[] = await res.json();
        await AsyncStorage.setItem(INBOX_KEY, JSON.stringify(items));
        return items;
      }
    }
  } catch {}
  const raw = await AsyncStorage.getItem(INBOX_KEY);
  return raw ? (JSON.parse(raw) as NewsItem[]) : [];
}
