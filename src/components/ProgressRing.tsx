import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';

interface Props {
  percentage: number;
  label: string;
  color: string;
  size?: number;
}

export function ProgressRing({ percentage, label, color, size = 80 }: Props) {
  const { theme: t } = useTheme();
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = circumference * (1 - Math.min(percentage, 100) / 100);

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={t.border} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={filled}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <Text style={{ color: t.text, fontSize: size * 0.18, fontWeight: '800' }}>{Math.round(percentage)}%</Text>
        <Text style={{ color: t.textMuted, fontSize: size * 0.10, marginTop: 1 }}>{label}</Text>
      </View>
    </View>
  );
}
