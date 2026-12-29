import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { FAQ, LINKS, TICKETS } from '../data';
import { C } from '../theme';
import { Button, Card, Title } from '../ui';

export default function Info() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <View>
      <Title sub="Stade de Kéroza · Le Faouët (56320)">Infos pratiques</Title>

      <Card>
        <Text style={{ fontWeight: '900', fontSize: 18, color: C.blue, marginBottom: 8 }}>Billetterie</Text>
        {TICKETS.map((t, i) => (
          <View key={t.label} style={{ paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '700', color: C.ink, flexShrink: 1 }}>{t.label}{t.star ? ' ★' : ''}</Text>
              <Text style={{ fontWeight: '900', color: C.red }}>{t.price}</Text>
            </View>
            <Text style={{ color: C.muted, fontSize: 12 }}>{t.note}</Text>
          </View>
        ))}
        <View style={{ height: 10 }} />
        <Button label="Réserver" onPress={() => Linking.openURL(LINKS.billetterie)} />
      </Card>

      <Text style={{ fontWeight: '900', fontSize: 18, color: C.blue, marginVertical: 6 }}>FAQ</Text>
      {FAQ.map((f, i) => (
        <Pressable key={f.q} onPress={() => setOpen(open === i ? null : i)}>
          <Card style={{ paddingVertical: 12 }}>
            <Text style={{ fontWeight: '800', color: C.ink }}>{open === i ? '− ' : '+ '}{f.q}</Text>
            {open === i && <Text style={{ marginTop: 8, lineHeight: 21, color: C.ink }}>{f.a}</Text>}
          </Card>
        </Pressable>
      ))}

      <Card>
        <Text style={{ fontWeight: '800', marginBottom: 8, color: C.ink }}>Suis-nous</Text>
        <Button kind="ghost" label="Instagram" onPress={() => Linking.openURL(LINKS.instagram)} />
        <View style={{ height: 8 }} />
        <Button kind="ghost" label="Facebook" onPress={() => Linking.openURL(LINKS.facebook)} />
        <View style={{ height: 8 }} />
        <Button kind="ghost" label="Site du festival" onPress={() => Linking.openURL(LINKS.site)} />
      </Card>
    </View>
  );
}
