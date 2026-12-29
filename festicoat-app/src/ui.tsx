import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { C, R } from './theme';

export function Title({ children, sub }: { children: string; sub?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.title}>{children}</Text>
      {sub ? <Text style={s.sub}>{sub}</Text> : null}
    </View>
  );
}
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}
export function Button({ label, onPress, kind = 'red' }: { label: string; onPress: () => void; kind?: 'red' | 'ghost' }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.btn, kind === 'ghost' && s.btnGhost, pressed && { opacity: 0.8 }]}
    >
      <Text style={[s.btnTxt, kind === 'ghost' && { color: C.red }]}>{label}</Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', color: C.red, letterSpacing: 0.5, textTransform: 'uppercase' },
  sub: { fontSize: 14, color: C.muted, marginTop: 2 },
  card: { backgroundColor: C.card, borderRadius: R, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.line },
  btn: { backgroundColor: C.red, borderRadius: 999, paddingVertical: 13, paddingHorizontal: 22, alignItems: 'center' },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 2, borderColor: C.red },
  btnTxt: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
