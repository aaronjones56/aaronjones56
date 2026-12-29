import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { NewsItem, loadNews, pushEnabled, registerForPush } from '../push';
import { C } from '../theme';
import { Button, Card, Title } from '../ui';

export default function News({ refreshKey }: { refreshKey: number }) {
  const [items, setItems] = useState<NewsItem[] | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [msg, setMsg] = useState('');

  const refresh = useCallback(async () => {
    setItems(await loadNews());
    setEnabled(await pushEnabled());
  }, []);
  useEffect(() => { refresh(); }, [refresh, refreshKey]);

  const enable = async () => {
    const r = await registerForPush();
    setMsg(r.ok ? 'Notifications activées ✅' : r.reason ?? 'Impossible d’activer les notifications.');
    refresh();
  };

  return (
    <View>
      <Title sub="Annonces, horaires, bons plans, infos de dernière minute">Actus</Title>
      {!enabled && (
        <Card style={{ backgroundColor: C.sun }}>
          <Text style={{ fontWeight: '900', color: C.ink, fontSize: 16 }}>🔔 Ne rate rien !</Text>
          <Text style={{ color: C.ink, marginVertical: 8 }}>
            Active les notifications pour recevoir les horaires, la météo et les surprises en direct.
          </Text>
          <Button label="Activer les notifications" onPress={enable} />
        </Card>
      )}
      {msg ? <Text style={{ color: C.muted, marginBottom: 10 }}>{msg}</Text> : null}
      {items === null ? <Text style={{ color: C.muted }}>Chargement…</Text> : null}
      {items?.length === 0 && <Text style={{ color: C.muted }}>Pas encore d’actu. Reviens bientôt !</Text>}
      {items?.map((n) => (
        <Card key={n.id}>
          <Text style={{ fontWeight: '900', fontSize: 16, color: C.red }}>{n.title}</Text>
          <Text style={{ color: C.ink, marginTop: 4, lineHeight: 21 }}>{n.body}</Text>
          <Text style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>
            {new Date(n.sentAt).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}
          </Text>
        </Card>
      ))}
    </View>
  );
}
