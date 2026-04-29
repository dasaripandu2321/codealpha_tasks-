import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { VictoryBar, VictoryChart, VictoryAxis, VictoryArea, VictoryLine } from 'victory';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';
import { GlassCard } from '../../components/GlassCard';

const { width } = Dimensions.get('window');
const CHART_W = Math.min(width - 56, 580);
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
    calories: { color: t.danger,   label: 'kcal',  icon: '🔥' },
    steps:    { color: t.accent,   label: 'steps', icon: '👟' },
    sleep:    { color: '#7C6FFF',  label: 'hours', icon: '🌙' },
  };
  const mc = METRIC_CONFIG[metric];
  const total   = data.reduce((s, d) => s + d.y, 0);
  const avg     = total / data.length;
  const best    = Math.max(...data.map((d) => d.y));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>

      {/* Header */}
      <View style={{ marginBottom: 20 }}>
        {/* @ts-ignore */}
        <div style={{ background: `linear-gradient(135deg, ${t.grad1}, ${t.grad2})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: 26, fontWeight: 900 }}>Analytics</div>
        <Text style={{ color: t.textSub, fontSize: 13, marginTop: 2 }}>Your performance over time</Text>
      </View>

      {/* Stat Cards */}
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total', value: total.toFixed(0), icon: mc.icon },
          { label: 'Daily Avg', value: avg.toFixed(1), icon: '📊' },
          { label: 'Best Day', value: best.toFixed(0), icon: '🏆' },
        ].map(({ label, value, icon }) => (
          <GlassCard key={label} glow={mc.color} style={{ flex: 1, alignItems: 'center', paddingVertical: 14 }}>
            <Text style={{ fontSize: 20, marginBottom: 4 }}>{icon}</Text>
            {/* @ts-ignore */}
            <div style={{ background: `linear-gradient(135deg, ${mc.color}, ${mc.color}88)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: 20, fontWeight: 800 }}>{value}</div>
            <Text style={{ color: t.textMuted, fontSize: 10, marginTop: 2 }}>{label} · {mc.label}</Text>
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

      {/* Chart */}
      <GlassCard glow={mc.color} style={{ marginBottom: 16, paddingHorizontal: 4 }}>
        <VictoryChart width={CHART_W} height={200} padding={{ top: 20, bottom: 40, left: 50, right: 20 }}>
          <VictoryAxis style={{ tickLabels: { fill: t.textSub, fontSize: 11 }, axis: { stroke: t.border }, grid: { stroke: 'transparent' } }} />
          <VictoryAxis dependentAxis style={{ tickLabels: { fill: t.textSub, fontSize: 11 }, axis: { stroke: 'transparent' }, grid: { stroke: t.border, strokeDasharray: '4,4' } }} />
          {metric === 'sleep'
            ? <VictoryArea data={data} style={{ data: { fill: mc.color + '33', stroke: mc.color, strokeWidth: 2.5 } }} />
            : <VictoryBar  data={data} style={{ data: { fill: mc.color, borderRadius: 6 } }} cornerRadius={{ top: 5 }} />
          }
        </VictoryChart>
      </GlassCard>

    </ScrollView>
  );
}
