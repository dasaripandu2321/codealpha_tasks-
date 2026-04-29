import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface Props {
  title: string;
  value: string;
  unit?: string;
  icon?: string;
  style?: ViewStyle;
}

export function BentoCard({ title, value, unit, icon, style }: Props) {
  const { theme: t } = useTheme();
  return (
    <View style={[{ backgroundColor: t.card, borderRadius: 16, padding: 16, flex: 1, margin: 6 }, style]}>
      {icon && <Text style={{ fontSize: 22, marginBottom: 6 }}>{icon}</Text>}
      <Text style={{ color: t.textSub, fontSize: 12, marginBottom: 4 }}>{title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <Text style={{ color: t.text, fontSize: 24, fontWeight: '700' }}>{value}</Text>
        {unit && <Text style={{ color: t.textSub, fontSize: 13, marginBottom: 3 }}> {unit}</Text>}
      </View>
    </View>
  );
}
