import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DAYS } from '../data';
import { C } from '../theme';
import { Card, Title } from '../ui';

export default function Program() {
  const [day, setDay] = useState('fri');
  const d = DAYS.find((x) => x.key === day)!;
  return (
    <View>
      <Title sub="Ouverture 16h45 · horaires des concerts bientôt annoncés">Programmation</Title>
      <View style={s.tabs}>
        {DAYS.map((x) => (
          <Pressable key={x.key} onPress={() => setDay(x.key)} style={[s.tab, day === x.key && s.tabOn]}>
            <Text style={[s.tabTxt, day === x.key && { color: '#fff' }]}>{x.label} {x.date}</Text>
          </Pressable>
        ))}
      </View>
      <Card>
        {d.artists.map((a, i) => (
          <View key={a.name + i} style={[s.row, i > 0 && s.sep]}>
            <Text style={[s.name, a.headliner && s.head]}>{a.name}</Text>
            {a.headliner ? <Text style={s.star}>✦</Text> : null}
          </View>
        ))}
        {d.key === 'fri' && <Text style={s.soon}>D’autres artistes seront bientôt annoncés.</Text>}
      </Card>
    </View>
  );
}
const s = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 11, borderRadius: 999, borderWidth: 2, borderColor: C.blue, alignItems: 'center' },
  tabOn: { backgroundColor: C.blue },
  tabTxt: { fontWeight: '800', color: C.blue, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  sep: { borderTopWidth: 1, borderTopColor: C.line },
  name: { fontSize: 17, color: C.ink, fontWeight: '600' },
  head: { fontSize: 20, fontWeight: '900', color: C.red },
  star: { color: C.sun, fontSize: 18 },
  soon: { color: C.muted, fontStyle: 'italic', marginTop: 8 },
});
