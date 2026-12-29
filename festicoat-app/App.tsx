import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import Cashless from './src/screens/Cashless';
import Home from './src/screens/Home';
import Info from './src/screens/Info';
import News from './src/screens/News';
import Program from './src/screens/Program';
import { pushEnabled, registerForPush } from './src/push';
import { C } from './src/theme';

const TABS = [
  { key: 'home', label: 'Accueil', icon: '🏠' },
  { key: 'prog', label: 'Prog', icon: '🎸' },
  { key: 'news', label: 'Actus', icon: '🔔' },
  { key: 'cash', label: 'Cashless', icon: '💳' },
  { key: 'info', label: 'Infos', icon: 'ℹ️' },
] as const;
type TabKey = (typeof TABS)[number]['key'];

export default function App() {
  const [tab, setTab] = useState<TabKey>('home');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    // Si la permission a déjà été donnée, on rafraîchit le jeton silencieusement à chaque lancement.
    pushEnabled().then((ok) => { if (ok) registerForPush().catch(() => {}); });
    // Notification reçue app ouverte → on recharge les actus.
    const a = Notifications.addNotificationReceivedListener(() => setRefreshKey((k) => k + 1));
    // Tap sur une notification → ouvre l'onglet Actus.
    const b = Notifications.addNotificationResponseReceivedListener(() => { setTab('news'); setRefreshKey((k) => k + 1); });
    return () => { a.remove(); b.remove(); };
  }, []);

  return (
    <SafeAreaView style={s.root}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={s.scroll}>
        {tab === 'home' && <Home />}
        {tab === 'prog' && <Program />}
        {tab === 'news' && <News refreshKey={refreshKey} />}
        {tab === 'cash' && <Cashless />}
        {tab === 'info' && <Info />}
      </ScrollView>
      <View style={s.bar}>
        {TABS.map((t) => (
          <Pressable key={t.key} onPress={() => setTab(t.key)} style={s.item} accessibilityRole="tab">
            <Text style={{ fontSize: 20, opacity: tab === t.key ? 1 : 0.5 }}>{t.icon}</Text>
            <Text style={[s.lbl, tab === t.key && { color: C.red }]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.cream, paddingTop: Platform.OS === 'android' ? 28 : 0 },
  scroll: { padding: 16, paddingBottom: 30 },
  bar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line, paddingBottom: Platform.OS === 'ios' ? 6 : 0 },
  item: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  lbl: { fontSize: 11, fontWeight: '700', color: C.muted, marginTop: 2 },
});
