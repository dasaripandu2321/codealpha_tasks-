import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Alert, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { v4 as uuid } from 'uuid';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';
import { GlassCard } from '../../components/GlassCard';
import { SleepQuality } from '../../core/interfaces/SleepSession';

const QUALITIES: { key: SleepQuality; emoji: string; color: string }[] = [
  { key: 'poor', emoji: '😫', color: '#FF6B9D' },
  { key: 'fair', emoji: '😐', color: '#FFD166' },
  { key: 'good', emoji: '😊', color: '#4CC9F0' },
  { key: 'deep', emoji: '😴', color: '#7C6FFF' },
];
const DURATION_OPTIONS = [4, 5, 6, 7, 8, 9, 10];

export function SleepScreen() {
  const { user, addSleep, sleep: sleepLogs } = useStore();
  const { theme: t } = useTheme();
  const [duration, setDuration] = useState(8);
  const [quality, setQuality]   = useState<SleepQuality>('good');
  const [saved, setSaved]       = useState(false);

  const selectedQ  = QUALITIES.find((q) => q.key === quality)!;
  const sleepScore = Math.round((duration / 10) * 50 + (['poor','fair','good','deep'].indexOf(quality) / 3) * 50);

  async function handleSave() {
    if (!user) { Alert.alert('Please sign in first.'); return; }
    const durationMin = duration * 60;
    const now = Date.now();
    const session = { id: uuid(), userId: user.id, startTime: now - durationMin * 60 * 1000, endTime: now, durationMin, quality, source: 'manual' as const };
    await (await import('../../data/local/LocalRepository')).LocalRepository.insertSleep(session);
    addSleep(session);
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  }

  const recent = [...sleepLogs].sort((a, b) => b.startTime - a.startTime).slice(0, 5);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>

        <Text style={{ color: t.text, fontSize: 26, fontWeight: '900', marginBottom: 4 }}>Sleep Log</Text>
        <Text style={{ color: t.textSub, fontSize: 13, marginBottom: 20 }}>Track your rest and recovery</Text>

        {/* Hero */}
        <LinearGradient colors={['#7C6FFF', '#4CC9F0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 28, marginBottom: 20, alignItems: 'center', shadowColor: '#7C6FFF', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 }}>
          <Text style={{ fontSize: 48 }}>{selectedQ.emoji}</Text>
          <Text style={{ color: '#fff', fontSize: 46, fontWeight: '900', marginTop: 4 }}>{duration}h</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 4 }}>{quality} sleep · Score {sleepScore}/100</Text>
        </LinearGradient>

        {/* Duration */}
        <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Hours Slept</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {DURATION_OPTIONS.map((h) => (
            <TouchableOpacity key={h} activeOpacity={0.75}
              style={{ borderWidth: 1.5, borderColor: duration === h ? t.accent : t.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: duration === h ? t.accent + '22' : t.cardSolid }}
              onPress={() => setDuration(h)}>
              <Text style={{ color: duration === h ? t.accent : t.textSub, fontSize: 15, fontWeight: duration === h ? '800' : '400' }}>{h}h</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quality */}
        <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Sleep Quality</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
          {QUALITIES.map((q) => (
            <TouchableOpacity key={q.key} activeOpacity={0.75}
              style={{ flex: 1, borderWidth: 1.5, borderColor: quality === q.key ? q.color : t.border, borderRadius: 16, paddingVertical: 14, alignItems: 'center', backgroundColor: quality === q.key ? q.color + '22' : t.cardSolid }}
              onPress={() => setQuality(q.key)}>
              <Text style={{ fontSize: 24, marginBottom: 4 }}>{q.emoji}</Text>
              <Text style={{ color: quality === q.key ? q.color : t.textMuted, fontSize: 11, fontWeight: quality === q.key ? '800' : '400', textTransform: 'capitalize' }}>{q.key}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Save */}
        <TouchableOpacity onPress={handleSave} activeOpacity={0.85} style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 24, shadowColor: '#7C6FFF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}>
          <LinearGradient colors={saved ? [t.success, t.success + 'cc'] : ['#7C6FFF', '#4CC9F0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 16, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{saved ? '✓  Sleep Logged!' : '🌙  Log Sleep'}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Recent */}
        {recent.length > 0 && (
          <GlassCard>
            <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 14 }}>Recent Sessions</Text>
            {recent.map((s, i) => {
              const q = QUALITIES.find((q) => q.key === s.quality);
              return (
                <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: i < recent.length - 1 ? 1 : 0, borderBottomColor: t.border }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={{ fontSize: 20 }}>{q?.emoji ?? '😴'}</Text>
                    <View>
                      <Text style={{ color: t.text, fontSize: 14, fontWeight: '700' }}>{(s.durationMin / 60).toFixed(1)}h</Text>
                      <Text style={{ color: t.textMuted, fontSize: 11 }}>{new Date(s.startTime).toLocaleDateString()}</Text>
                    </View>
                  </View>
                  <View style={{ backgroundColor: (q?.color ?? t.accent) + '22', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Text style={{ color: q?.color ?? t.accent, fontSize: 12, fontWeight: '700', textTransform: 'capitalize' }}>{s.quality}</Text>
                  </View>
                </View>
              );
            })}
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
