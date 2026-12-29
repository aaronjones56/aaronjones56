import React from 'react';
import { Linking, Text, View } from 'react-native';
import { CASHLESS_STEPS, LINKS } from '../data';
import { C } from '../theme';
import { Button, Card, Title } from '../ui';

export default function Cashless() {
  return (
    <View>
      <Title sub="Moins de queue au bar, plus de temps devant les concerts">Cashless</Title>
      <Card style={{ backgroundColor: C.blue }}>
        <Text style={{ color: '#fff', fontSize: 16, lineHeight: 23 }}>
          Tous les bars et stands sont en cashless : <Text style={{ fontWeight: '900', color: C.sun }}>ni espèces ni CB au comptoir</Text>.
          Espèces et CB uniquement aux points de rechargement.
        </Text>
      </Card>
      {CASHLESS_STEPS.map(([t, d], i) => (
        <Card key={t} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <Text style={{ fontSize: 28, fontWeight: '900', color: C.red }}>{i + 1}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', fontSize: 16, color: C.ink }}>{t}</Text>
            <Text style={{ color: C.ink, marginTop: 2, lineHeight: 21 }}>{d}</Text>
          </View>
        </Card>
      ))}
      <Card>
        <Text style={{ color: C.ink, lineHeight: 21 }}>
          💳 1 € de frais d’activation, prélevé une seule fois au premier rechargement (non remboursable).{'\n'}
          ⚠️ Crée ton compte avec la bonne adresse e-mail : le remboursement passe uniquement par le compte en ligne.
        </Text>
        <View style={{ height: 12 }} />
        <Button label="Mon compte cashless" onPress={() => Linking.openURL(LINKS.cashless)} />
      </Card>
    </View>
  );
}
