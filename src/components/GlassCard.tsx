import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  glow?: string;
}

export function GlassCard({ children, style, glow }: Props) {
  const { theme: t, isDark } = useTheme();
  return (
    <View style={[{
      backgroundColor: t.cardSolid,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: glow ? glow + '40' : t.border,
      padding: 16,
      shadowColor: glow ?? t.accent,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.2 : 0.08,
      shadowRadius: 12,
      elevation: 4,
    }, style]}>
      {children}
    </View>
  );
}
