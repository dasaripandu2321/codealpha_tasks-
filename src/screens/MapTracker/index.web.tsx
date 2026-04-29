import React from 'react';
import { View, Text, SafeAreaView } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { GlassCard } from '../../components/GlassCard';

export function MapTrackerScreen() {
  const { theme: t } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' }}>
        <GlassCard style={{ alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 56, marginBottom: 16 }}>🗺️</Text>
          <Text style={{ color: t.text, fontSize: 20, fontWeight: '800', marginBottom: 8 }}>Map Tracker</Text>
          <Text style={{ color: t.textSub, fontSize: 14, textAlign: 'center', lineHeight: 22 }}>
            GPS route tracking is available on the{'\n'}
            Android app only.{'\n\n'}
            Install the APK on your phone to use{'\n'}
            live route tracking with Google Maps.
          </Text>
        </GlassCard>
      </View>
    </SafeAreaView>
  );
}
