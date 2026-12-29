import React, { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { FESTIVAL_START } from '../config';
import { LINKS } from '../data';
import { C, R } from '../theme';
import { Button, Card } from '../ui';

function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, FESTIVAL_START.getTime() - now);
  return {
    live: ms === 0,
    d: Math.floor(ms / 864e5),
    h: Math.floor(ms / 36e5) % 24,
    m: Math.floor(ms / 6e4) % 60,
    s: Math.floor(ms / 1e3) % 60,
  };
}

export default function Home() {
  const t = useCountdown();
  return (
    <View>
      <View style={s.hero}>
        <Text style={s.kicker}>Le Faouët (56) · Édition 2027</Text>
        <Text style={s.logo}>FESTI<Text style={{ color: C.sun }}>’COAT</Text></Text>
        <Text style={s.tag}>Festi’Coat fait sa Féria !</Text>
        <Text style={s.dates}>Vendredi 4 & samedi 5 juin 2027</Text>
      </View>

      <Card>
        <Text style={s.cdTitle}>{t.live ? 'C’est parti, olé ! 🎉' : 'Plus que…'}</Text>
        {!t.live && (
          <View style={s.cdRow}>
            {([['jours', t.d], ['h', t.h], ['min', t.m], ['sec', t.s]] as const).map(([l, v]) => (
              <View key={l} style={s.cdBox}>
                <Text style={s.cdNum}>{String(v).padStart(2, '0')}</Text>
                <Text style={s.cdLbl}>{l}</Text>
              </View>
            ))}
          </View>
        )}
        <Text style={s.small}>Ouverture 16h45 · fermeture 2h30 · entrées fermées à minuit</Text>
      </Card>

      <Card>
        <Text style={s.h}>Foulard rouge autour du cou ☀️</Text>
        <Text style={s.p}>
          Deux jours de concerts et de fête au cœur du Centre-Bretagne : bandas, bodega et ambiance du sud-ouest,
          portés par des bénévoles. Camping gratuit avec ton pass !
        </Text>
        <View style={{ height: 12 }} />
        <Button label="Prendre mon billet →" onPress={() => Linking.openURL(LINKS.billetterie)} />
        <View style={{ height: 8 }} />
        <Button kind="ghost" label="Itinéraire vers le Stade de Kéroza" onPress={() => Linking.openURL(LINKS.maps)} />
      </Card>
    </View>
  );
}
const s = StyleSheet.create({
  hero: { backgroundColor: C.red, borderRadius: R + 6, padding: 22, marginBottom: 14 },
  kicker: { color: '#fff', opacity: 0.9, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', fontSize: 12 },
  logo: { color: '#fff', fontSize: 44, fontWeight: '900', marginTop: 6, letterSpacing: 1 },
  tag: { color: '#fff', fontSize: 18, fontWeight: '700', marginTop: 2 },
  dates: { color: C.sun, fontSize: 16, fontWeight: '800', marginTop: 10 },
  cdTitle: { fontSize: 16, fontWeight: '800', color: C.blue, marginBottom: 10 },
  cdRow: { flexDirection: 'row', gap: 8 },
  cdBox: { flex: 1, backgroundColor: C.blue, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  cdNum: { color: '#fff', fontSize: 28, fontWeight: '900' },
  cdLbl: { color: C.sun, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  small: { color: C.muted, fontSize: 12, marginTop: 10 },
  h: { fontSize: 18, fontWeight: '800', color: C.ink, marginBottom: 6 },
  p: { fontSize: 15, lineHeight: 22, color: C.ink },
});
