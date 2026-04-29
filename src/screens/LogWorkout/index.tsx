import React, { useState } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { v4 as uuid } from 'uuid';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';
import { getMetValue, calculateCalories, MET_VALUES } from '../../core/algorithms/MetCalculator';
import { LocalRepository } from '../../data/local/LocalRepository';

const ACTIVITY_ICONS: Record<string, string> = {
  running: '🏃', cycling: '🚴', walking: '🚶', swimming: '🏊',
  yoga: '🧘', hiit: '⚡', weightlifting: '🏋️', basketball: '🏀', football: '⚽', rest: '😴',
};

interface Props { visible: boolean; onClose: () => void; }

export function LogWorkoutModal({ visible, onClose }: Props) {
  const { user, addActivity } = useStore();
  const { theme: t } = useTheme();
  const [type, setType]         = useState('running');
  const [duration, setDuration] = useState('');
  const [saving, setSaving]     = useState(false);

  const met          = getMetValue(type);
  const dur          = parseFloat(duration) || 0;
  const previewKcal  = user?.weightKg && dur > 0 ? calculateCalories(met, user.weightKg, dur) : null;

  async function handleSave() {
    if (!user?.weightKg) {
      Alert.alert('Missing weight', 'Please set your weight in Profile first.');
      return;
    }
    if (!dur || dur <= 0) {
      Alert.alert('Invalid duration', 'Please enter a valid duration in minutes.');
      return;
    }
    setSaving(true);
    try {
      const kcal = calculateCalories(met, user.weightKg, dur);
      const activity = {
        id: uuid(),
        userId: user.id,
        source: 'manual' as const,
        activityType: type,
        metValue: met,
        durationMin: dur,
        caloriesKcal: kcal,
        recordedAt: Date.now(),
      };
      await LocalRepository.insertActivity(activity);
      addActivity(activity);
      setDuration('');
      onClose();
      Alert.alert('Workout Saved! 🎉', `${type} · ${dur} min · ${kcal} kcal burned`);
    } catch (e) {
      Alert.alert('Error', 'Failed to save workout. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }} activeOpacity={1} onPress={onClose} />
        <View style={{ backgroundColor: t.cardSolid, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, borderTopWidth: 1, borderColor: t.border }}>

          {/* Handle bar */}
          <View style={{ width: 40, height: 4, backgroundColor: t.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 }} />

          <Text style={{ color: t.text, fontSize: 22, fontWeight: '900', marginBottom: 20 }}>Log Workout</Text>

          {/* Activity selector */}
          <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>Activity Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
            {Object.keys(MET_VALUES).map((tp) => (
              <TouchableOpacity key={tp} activeOpacity={0.75}
                style={{ borderWidth: 1.5, borderColor: type === tp ? t.accent : t.border, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, backgroundColor: type === tp ? t.accent + '22' : t.bg, flexDirection: 'row', alignItems: 'center', gap: 6 }}
                onPress={() => setType(tp)}>
                <Text style={{ fontSize: 16 }}>{ACTIVITY_ICONS[tp] ?? '🏃'}</Text>
                <Text style={{ color: type === tp ? t.accent : t.textSub, fontSize: 13, fontWeight: type === tp ? '700' : '400', textTransform: 'capitalize' }}>{tp}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Duration input */}
          <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>Duration (minutes)</Text>
          <TextInput
            style={{ backgroundColor: t.bg, color: t.text, borderRadius: 14, padding: 14, fontSize: 20, fontWeight: '700', borderWidth: 1.5, borderColor: t.border, marginBottom: 12, textAlign: 'center' }}
            keyboardType="numeric"
            placeholder="30"
            placeholderTextColor={t.textMuted}
            value={duration}
            onChangeText={setDuration}
            returnKeyType="done"
          />

          {/* Calorie preview */}
          {previewKcal !== null && previewKcal > 0 && (
            <View style={{ backgroundColor: t.accent + '18', borderRadius: 12, padding: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: t.accent + '33' }}>
              <Text style={{ fontSize: 18 }}>🔥</Text>
              <Text style={{ color: t.accent, fontSize: 15, fontWeight: '700' }}>~{previewKcal} kcal will be burned</Text>
            </View>
          )}

          {/* SAVE BUTTON — uses TouchableOpacity directly, no nesting issues */}
          <TouchableOpacity
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
            style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 12, elevation: 8 }}>
            <LinearGradient
              colors={saving ? [t.textMuted, t.textMuted] : [t.grad1, t.grad2]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{ padding: 18, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 17, fontWeight: '900' }}>
                {saving ? 'Saving…' : '💾  Save Workout'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={{ alignItems: 'center', padding: 12 }}>
            <Text style={{ color: t.textMuted, fontSize: 14 }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
