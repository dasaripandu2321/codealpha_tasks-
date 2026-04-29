import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useStore } from '../store';
import { useTheme } from '../theme/ThemeContext';
import { GlassCard } from './GlassCard';
import { v4 as uuid } from 'uuid';
import { LocalRepository } from '../data/local/LocalRepository';

const AMOUNTS = [150, 250, 350, 500];

export function WaterLogger() {
  const { user, metrics, setMetrics } = useStore();
  const { theme: t } = useTheme();
  const [lastAdded, setLastAdded] = useState<number | null>(null);

  async function addWater(ml: number) {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];
    const updated = {
      id: metrics?.id ?? uuid(), userId: user.id, date: today,
      weightKg: metrics?.weightKg, bmi: metrics?.bmi,
      heartRate: metrics?.heartRate, steps: metrics?.steps ?? 0,
      waterMl: (metrics?.waterMl ?? 0) + ml, source: 'manual' as const,
    };
    await LocalRepository.upsertMetrics(updated);
    setMetrics(updated);
    setLastAdded(ml);
    setTimeout(() => setLastAdded(null), 1500);
  }

  return (
    <GlassCard glow={t.info} style={{ marginTop: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 18 }}>💧</Text>
          <Text style={{ color: t.text, fontSize: 14, fontWeight: '700' }}>Quick Add Water</Text>
        </View>
        {lastAdded && (
          <View style={{ backgroundColor: t.info + '22', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: t.info + '44' }}>
            <Text style={{ color: t.info, fontSize: 12, fontWeight: '700' }}>+{lastAdded}ml ✓</Text>
          </View>
        )}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {AMOUNTS.map((ml) => (
          <TouchableOpacity
            key={ml}
            style={{ flex: 1, backgroundColor: t.info + '18', borderRadius: 12, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: t.info + '33' }}
            onPress={() => addWater(ml)}
            activeOpacity={0.7}
          >
            <Text style={{ color: t.info, fontSize: 13, fontWeight: '700' }}>+{ml}</Text>
            <Text style={{ color: t.textMuted, fontSize: 9, marginTop: 2 }}>ml</Text>
          </TouchableOpacity>
        ))}
      </View>
    </GlassCard>
  );
}
