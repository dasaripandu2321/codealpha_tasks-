import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface Props {
  percentage: number;
  label: string;
  color: string;
  size?: number;
}

export function ProgressRing({ percentage, label, color, size = 80 }: Props) {
  const { theme: t } = useTheme();
  const deg = Math.round((percentage / 100) * 360);
  const inner = size - 16;

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      {/* @ts-ignore */}
      <div style={{
        position: 'absolute', width: size, height: size, borderRadius: '50%',
        background: `conic-gradient(${color} ${deg}deg, ${t.border} ${deg}deg)`,
        transition: 'background 0.5s ease',
      }} />
      {/* @ts-ignore */}
      <div style={{
        position: 'absolute', width: inner, height: inner, borderRadius: '50%',
        background: t.bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
      }}>
        <Text style={{ color: t.text, fontSize: size * 0.18, fontWeight: '800', lineHeight: size * 0.22 }}>{Math.round(percentage)}%</Text>
        <Text style={{ color: t.textMuted, fontSize: size * 0.10, marginTop: 1 }}>{label}</Text>
      </div>
    </View>
  );
}
