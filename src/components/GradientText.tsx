/**
 * Cross-platform gradient text using a mask on web, colored text on native.
 * On native we just use the first gradient color since RN doesn't support text gradients.
 */
import React from 'react';
import { Text, TextStyle, Platform } from 'react-native';

interface Props {
  colors: [string, string];
  style?: TextStyle;
  children: string;
}

export function GradientText({ colors, style, children }: Props) {
  if (Platform.OS === 'web') {
    return (
      // @ts-ignore
      <div style={{
        background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        display: 'inline-block',
        ...(style as any),
      }}>
        {children}
      </div>
    );
  }
  return <Text style={[style, { color: colors[0] }]}>{children}</Text>;
}
