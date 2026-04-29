import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';
import { GlassCard } from '../../components/GlassCard';

// Native fallback — simple bar chart using RN Views (no victory-native dependency)
const { width } = Dimensions.get('window');
type Range = 'weekly' | 'monthly';
type Metric = 'calories' | 'steps' | 'sleep';
const DAY_LABELS   = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_LABELS = ['W1', 'W2', 'W3', 'W4'];

export function AnalyticsScreen() {
  const { activities, sleep } = useStore();
  const { theme: t } = useTheme();
  const [range, setRange]   = useState<Range>('weekly');
  const [metric, setMetric] = useState<Metric>('calories');
  const labels = range === 'weekly' ? DAY_LABELS : MONTH_LABELS;

  const data = labels.map((label, i) => {
    if (metric === 'calories') return { x: label, y: activities.filter((a) => new Date(a.recordedAt).getDay() === (i + 1) % 7).reduce((s, a) => s + a.caloriesKcal, 0) };
    if (metric === 'sleep')    return { x: label, y: sleep.filter((s) => new Date(s.startTime).getDay() === (i + 1) % 7).reduce((s, sl) => s + sl.durationMin / 60, 0) };
    return { x: label, y: Math.floor(Math.random() * 8000 + 2000) };
  });

  const METRIC_CONFIG = {
    calories: { color: t.danger,  label: 'kcal',  icon: '🔥' },
    steps:    { color: t.accent,  label: 'steps', icon: '👟' },
    sleep:    { color: '#7C6FFF', label: 'hours', icon: '🌙' },
  };
  const mc    = METRIC_CONFIG[metric];
  const total = data.reduce((s, d) => s + d.y, 0);
  const avg   = total / data.length;
  const best  = Math.max(...data.map((d) => d.y), 1);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>

        <View style={{ marginBottom: 20 }}>
          <Text style={{ color: t.text, fontSize: 26, fontWeight: '900' }}>Analytics</Text>
          <Text style={{ color: t.textSub, fontSize: 13, marginTop: 2 }}>Your performance over time</Text>
        </View>

        {/* Stat Cards */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
          {[
            { label: 'Total',     value: total.toFixed(0), icon: mc.icon },
            { label: 'Daily Avg', value: avg.toFixed(1),   icon: '📊' },
            { label: 'Best Day',  value: best.toFixed(0),  icon: '🏆' },
          ].map(({ label, value, icon }) => (
            <GlassCard key={label} glow={mc.color} style={{ flex: 1, alignItems: 'center', paddingVertical: 14 }}>
              <Text style={{ fontSize: 20, marginBottom: 4 }}>{icon}</Text>
              <Text style={{ color: mc.color, fontSize: 18, fontWeight: '800' }}>{value}</Text>
              <Text style={{ color: t.textMuted, fontSize: 10, marginTop: 2 }}>{label}</Text>
            </GlassCard>
          ))}
        </View>

        {/* Range Toggle */}
        <View style={{ flexDirection: 'row', backgroundColor: t.card, borderRadius: 14, padding: 4, marginBottom: 12, borderWidth: 1, borderColor: t.border }}>
          {(['weekly', 'monthly'] as Range[]).map((r) => (
            <TouchableOpacity key={r} activeOpacity={0.7}
              style={{ flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 11, backgroundColor: range === r ? t.accent : 'transparent' }}
              onPress={() => setRange(r)}>
              <Text style={{ color: range === r ? '#fff' : t.textSub, fontWeight: range === r ? '700' : '400', fontSize: 14 }}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Metric Selector */}
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
          {(Object.entries(METRIC_CONFIG) as [Metric, typeof mc][]).map(([key, cfg]) => (
            <TouchableOpacity key={key} activeOpacity={0.7}
              style={{ flex: 1, borderWidth: 1.5, borderColor: metric === key ? cfg.color : t.border, borderRadius: 12, paddingVertical: 10, alignItems: 'center', backgroundColor: metric === key ? cfg.color + '22' : t.card }}
              onPress={() => setMetric(key)}>
              <Text style={{ fontSize: 18, marginBottom: 2 }}>{cfg.icon}</Text>
              <Text style={{ color: metric === key ? cfg.color : t.textSub, fontSize: 11, fontWeight: metric === key ? '800' : '400', textTransform: 'capitalize' }}>{key}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bar Chart (pure RN) */}
        <GlassCard glow={mc.color} style={{ marginBottom: 16 }}>
          <Text style={{ color: t.textSub, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>
            {range === 'weekly' ? 'This Week' : 'This Month'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 6 }}>
            {data.map((d) => {
              const barH = Math.max(4, (d.y / best) * 100);
              return (
                <View key={d.x} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                  <Text style={{ color: t.textMuted, fontSize: 9 }}>{d.y > 0 ? Math.round(d.y) : ''}</Text>
                  <View style={{ width: '100%', height: barH, backgroundColor: mc.color, borderRadius: 6, opacity: 0.85 }} />
                  <Text style={{ color: t.textSub, fontSize: 10 }}>{d.x}</Text>
                </View>
              );
            })}
          </View>
        </GlassCard>

      </ScrollView>
    </SafeAreaView>
  );
}
