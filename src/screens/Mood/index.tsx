import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { v4 as uuid } from 'uuid';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';
import { GlassCard } from '../../components/GlassCard';
import { MoodLevel, EnergyLevel } from '../../core/interfaces/MoodLog';

const MOOD_OPTIONS = [
  { level: 1 as MoodLevel, emoji: '😞', label: 'Terrible', color: '#FF6B9D' },
  { level: 2 as MoodLevel, emoji: '😕', label: 'Bad',      color: '#FF9F43' },
  { level: 3 as MoodLevel, emoji: '😐', label: 'Okay',     color: '#FFD166' },
  { level: 4 as MoodLevel, emoji: '😊', label: 'Good',     color: '#4CC9F0' },
  { level: 5 as MoodLevel, emoji: '😄', label: 'Amazing',  color: '#06D6A0' },
];
const ENERGY_OPTIONS = [
  { level: 1 as EnergyLevel, emoji: '🪫', label: 'Drained',   color: '#FF6B9D' },
  { level: 2 as EnergyLevel, emoji: '😴', label: 'Tired',     color: '#FF9F43' },
  { level: 3 as EnergyLevel, emoji: '😌', label: 'Normal',    color: '#FFD166' },
  { level: 4 as EnergyLevel, emoji: '⚡', label: 'Energized', color: '#4CC9F0' },
  { level: 5 as EnergyLevel, emoji: '🚀', label: 'On Fire',   color: '#06D6A0' },
];

export function MoodScreen() {
  const { user, addMoodLog, moodLogs } = useStore();
  const { theme: t } = useTheme();
  const [mood, setMood]     = useState<MoodLevel>(3);
  const [energy, setEnergy] = useState<EnergyLevel>(3);
  const [note, setNote]     = useState('');
  const [saved, setSaved]   = useState(false);

  const selectedMood   = MOOD_OPTIONS.find((o) => o.level === mood)!;
  const selectedEnergy = ENERGY_OPTIONS.find((o) => o.level === energy)!;

  function handleSave() {
    if (!user) return;
    addMoodLog({ id: uuid(), userId: user.id, date: new Date().toISOString().split('T')[0], mood, energy, note: note.trim() || undefined, recordedAt: Date.now() });
    setNote(''); setSaved(true); setTimeout(() => setSaved(false), 2000);
  }

  const recent = [...moodLogs].sort((a, b) => b.recordedAt - a.recordedAt).slice(0, 7).reverse();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>

        <Text style={{ color: t.text, fontSize: 26, fontWeight: '900', marginBottom: 4 }}>Mood & Energy</Text>
        <Text style={{ color: t.textSub, fontSize: 13, marginBottom: 20 }}>Track how you feel every day</Text>

        {/* Summary Card */}
        <LinearGradient colors={[selectedMood.color + 'cc', selectedEnergy.color + 'cc']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 28, marginBottom: 20, alignItems: 'center', shadowColor: selectedMood.color, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8 }}>
          <Text style={{ fontSize: 52 }}>{selectedMood.emoji}</Text>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 8 }}>{selectedMood.label} · {selectedEnergy.label}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 4 }}>Mood · Energy</Text>
        </LinearGradient>

        {/* Mood Selector */}
        <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>How's your mood?</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
          {MOOD_OPTIONS.map((o) => (
            <TouchableOpacity key={o.level} activeOpacity={0.75}
              style={{ flex: 1, borderWidth: 1.5, borderColor: mood === o.level ? o.color : t.border, borderRadius: 16, paddingVertical: 12, alignItems: 'center', backgroundColor: mood === o.level ? o.color + '22' : t.cardSolid }}
              onPress={() => setMood(o.level)}>
              <Text style={{ fontSize: 22, marginBottom: 4 }}>{o.emoji}</Text>
              <Text style={{ color: mood === o.level ? o.color : t.textMuted, fontSize: 9, fontWeight: mood === o.level ? '800' : '400' }}>{o.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Energy Selector */}
        <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Energy level?</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
          {ENERGY_OPTIONS.map((o) => (
            <TouchableOpacity key={o.level} activeOpacity={0.75}
              style={{ flex: 1, borderWidth: 1.5, borderColor: energy === o.level ? o.color : t.border, borderRadius: 16, paddingVertical: 12, alignItems: 'center', backgroundColor: energy === o.level ? o.color + '22' : t.cardSolid }}
              onPress={() => setEnergy(o.level)}>
              <Text style={{ fontSize: 22, marginBottom: 4 }}>{o.emoji}</Text>
              <Text style={{ color: energy === o.level ? o.color : t.textMuted, fontSize: 9, fontWeight: energy === o.level ? '800' : '400' }}>{o.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Note */}
        <GlassCard style={{ marginBottom: 16 }}>
          <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>Note (optional)</Text>
          <TextInput style={{ backgroundColor: t.bg, color: t.text, borderRadius: 12, padding: 14, fontSize: 14, minHeight: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: t.border }}
            placeholder="What's on your mind?" placeholderTextColor={t.textMuted} value={note} onChangeText={setNote} multiline />
        </GlassCard>

        {/* Save */}
        <TouchableOpacity onPress={handleSave} activeOpacity={0.85} style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 24, shadowColor: t.grad1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}>
          <LinearGradient colors={saved ? [t.success, t.success + 'cc'] : [t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 16, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{saved ? '✓  Check-In Saved!' : 'Save Check-In'}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Trend */}
        {recent.length > 0 && (
          <GlassCard>
            <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>7-Day Mood Trend</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 80 }}>
              {recent.map((log) => {
                const opt = MOOD_OPTIONS.find((m) => m.level === log.mood)!;
                return (
                  <View key={log.id} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                    <Text style={{ fontSize: 13 }}>{opt.emoji}</Text>
                    <View style={{ width: '100%', height: log.mood * 10, backgroundColor: opt.color, borderRadius: 5, opacity: 0.85 }} />
                    <Text style={{ color: t.textMuted, fontSize: 8 }}>{log.date.slice(5)}</Text>
                  </View>
                );
              })}
            </View>
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
