import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';
import { GlassCard } from '../../components/GlassCard';
import { AiCoach, WorkoutSuggestion } from '../../core/engines/AiCoach';
import { RecoveryEngine } from '../../core/engines/RecoveryEngine';
import { calculateCalories } from '../../core/algorithms/MetCalculator';
import { LocalRepository } from '../../data/local/LocalRepository';
import { v4 as uuid } from 'uuid';

const GOAL_TYPES = [
  { key: 'general',     label: 'General',   icon: '⚡', color: '#7C6FFF' },
  { key: 'weight_loss', label: 'Fat Loss',  icon: '🔥', color: '#FF6B9D' },
  { key: 'muscle_gain', label: 'Muscle',    icon: '💪', color: '#FFD166' },
  { key: 'endurance',   label: 'Endurance', icon: '🏃', color: '#06D6A0' },
] as const;

export function CoachScreen() {
  const { user, activities, sleep, goalType, setGoalType, addActivity, unlockAchievement, streak } = useStore();
  const { theme: t } = useTheme();
  const [plan, setPlan]         = useState<WorkoutSuggestion[]>([]);
  const [logged, setLogged]     = useState<string[]>([]);
  const [saving, setSaving]     = useState<string | null>(null); // tracks which activity is saving

  const recovery = RecoveryEngine.calculate(sleep.slice(-3), activities.slice(-10), streak);
  const rc = recovery.score >= 70 ? t.success : recovery.score >= 40 ? t.warning : t.danger;

  function generate() {
    if (!user) {
      Alert.alert('Sign in required', 'Please sign in to generate a plan.');
      return;
    }
    const newPlan = AiCoach.generatePlan(user, activities, recovery.score, goalType);
    setPlan(newPlan);
    setLogged([]);
  }

  async function logSuggestion(s: WorkoutSuggestion) {
    // Already logged
    if (logged.includes(s.activity)) return;

    // Need weight to calculate calories
    if (!user?.weightKg) {
      Alert.alert('Weight required', 'Please set your weight in Profile to log workouts.');
      return;
    }

    setSaving(s.activity);
    try {
      const kcal = calculateCalories(s.metValue, user.weightKg, s.durationMin);
      const activity = {
        id: uuid(),
        userId: user.id,
        source: 'manual' as const,
        activityType: s.activity,
        metValue: s.metValue,
        durationMin: s.durationMin,
        caloriesKcal: kcal,
        recordedAt: Date.now(),
      };
      await LocalRepository.insertActivity(activity);
      addActivity(activity);
      unlockAchievement('first_workout');
      setLogged((l) => [...l, s.activity]);
      Alert.alert('Workout Logged! 🎉', `${s.activity} · ${s.durationMin} min · ${kcal} kcal`);
    } catch (e) {
      Alert.alert('Error', 'Failed to log workout. Please try again.');
    } finally {
      setSaving(null);
    }
  }

  const intensityColor = { low: t.info, medium: t.warning, high: t.danger };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>

        <Text style={{ color: t.text, fontSize: 26, fontWeight: '900', marginBottom: 4 }}>AI Coach</Text>
        <Text style={{ color: t.textSub, fontSize: 13, marginBottom: 20 }}>Personalized workouts for your body</Text>

        {/* Recovery Card */}
        <GlassCard glow={rc} style={{ marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>Recovery Score</Text>
              <Text style={{ color: rc, fontSize: 46, fontWeight: '900', lineHeight: 50 }}>{recovery.score}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: rc }} />
                <Text style={{ color: rc, fontSize: 13, fontWeight: '700' }}>{recovery.status}</Text>
              </View>
              <Text style={{ color: t.textSub, fontSize: 12, marginTop: 8, lineHeight: 18 }}>💡 {recovery.tip}</Text>
            </View>
            <View style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 4, borderColor: rc + '60', alignItems: 'center', justifyContent: 'center', backgroundColor: rc + '15' }}>
              <Text style={{ color: rc, fontSize: 18, fontWeight: '900' }}>{recovery.score}</Text>
            </View>
          </View>
        </GlassCard>

        {/* Goal Selector */}
        <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Training Goal</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
          {GOAL_TYPES.map((g) => (
            <TouchableOpacity key={g.key} activeOpacity={0.75}
              style={{ flex: 1, backgroundColor: goalType === g.key ? g.color + '22' : t.cardSolid, borderRadius: 14, padding: 12, alignItems: 'center', borderWidth: 1.5, borderColor: goalType === g.key ? g.color : t.border }}
              onPress={() => setGoalType(g.key)}>
              <Text style={{ fontSize: 22, marginBottom: 4 }}>{g.icon}</Text>
              <Text style={{ color: goalType === g.key ? g.color : t.textSub, fontSize: 10, fontWeight: goalType === g.key ? '800' : '400' }}>{g.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          onPress={generate}
          activeOpacity={0.85}
          style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 20, elevation: 8, shadowColor: t.grad1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12 }}>
          <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 16, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>✨  Generate My Plan</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Plan Cards */}
        {plan.map((s) => {
          const isLogged  = logged.includes(s.activity);
          const isSaving  = saving === s.activity;
          const btnColors = isLogged
            ? [t.success, t.success + 'cc']
            : isSaving
            ? [t.textMuted, t.textMuted]
            : [t.grad1, t.grad2];

          return (
            <GlassCard key={s.activity} glow={intensityColor[s.intensity]} style={{ marginBottom: 12 }}>
              {/* Header */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.text, fontSize: 19, fontWeight: '800' }}>
                    {s.activity.charAt(0).toUpperCase() + s.activity.slice(1)}
                  </Text>
                  <Text style={{ color: t.textSub, fontSize: 12, marginTop: 2 }}>
                    {s.durationMin} min · MET {s.metValue}
                    {user?.weightKg ? ` · ~${calculateCalories(s.metValue, user.weightKg, s.durationMin)} kcal` : ''}
                  </Text>
                </View>
                <View style={{ backgroundColor: intensityColor[s.intensity] + '22', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: intensityColor[s.intensity] + '55' }}>
                  <Text style={{ color: intensityColor[s.intensity], fontSize: 11, fontWeight: '700', textTransform: 'uppercase' }}>{s.intensity}</Text>
                </View>
              </View>

              <Text style={{ color: t.textSub, fontSize: 13, marginBottom: 14, lineHeight: 18 }}>📊 {s.reason}</Text>

              {/* Log button — standalone TouchableOpacity, no nesting */}
              <TouchableOpacity
                onPress={() => logSuggestion(s)}
                disabled={isLogged || isSaving}
                activeOpacity={0.8}
                style={{ borderRadius: 12, overflow: 'hidden', elevation: 4 }}>
                <LinearGradient
                  colors={btnColors as [string, string]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={{ padding: 14, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>
                    {isLogged ? '✓  Logged!' : isSaving ? 'Saving…' : '💪  Log This Workout'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </GlassCard>
          );
        })}

        {plan.length === 0 && (
          <View style={{ alignItems: 'center', marginTop: 40, paddingHorizontal: 20 }}>
            <Text style={{ fontSize: 56, marginBottom: 16 }}>🤖</Text>
            <Text style={{ color: t.textMuted, fontSize: 14, textAlign: 'center', lineHeight: 22 }}>
              Select your training goal above and tap{'\n'}"Generate My Plan" to get started.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
