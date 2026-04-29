import React, { useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ProgressRing } from '../../components/ProgressRing';
import { FAB } from '../../components/FAB';
import { GlassCard } from '../../components/GlassCard';
import { useStore } from '../../store';
import { LogWorkoutModal } from '../LogWorkout';
import { useSensorData } from '../../hooks/useSensorData';
import { useGoalProgress } from '../../hooks/useGoalProgress';
import { RecoveryEngine } from '../../core/engines/RecoveryEngine';
import { useTheme } from '../../theme/ThemeContext';
import { calcDailyWaterMl, caloriesFromSteps, getHRZone } from '../../core/engines/HealthCalculator';

export function DashboardScreen() {
  const { progress, metrics, xp, streak, sleep, activities, user, goal, liveSteps, isTracking } = useStore();
  const { theme: t } = useTheme();
  const [showLog, setShowLog] = useState(false);
  useSensorData();
  useGoalProgress();

  const level    = Math.floor(xp / 200) + 1;
  const xpPct    = (xp % 200) / 200;
  const rc       = RecoveryEngine.calculate(sleep.slice(-3), activities.slice(-10), streak);
  const rcColor  = rc.score >= 70 ? t.success : rc.score >= 40 ? t.warning : t.danger;

  // Live metrics
  const steps       = isTracking ? liveSteps : (metrics?.steps ?? 0);
  const heartRate   = metrics?.heartRate;
  const hrZone      = heartRate ? getHRZone(heartRate) : null;
  const waterMl     = metrics?.waterMl ?? 0;
  const waterTarget = user?.weightKg ? calcDailyWaterMl(user.weightKg) : 2500;
  const waterPct    = Math.min(100, Math.round((waterMl / waterTarget) * 100));
  const stepCals    = caloriesFromSteps(steps, user?.weightKg ?? 70);
  const totalCals   = stepCals + activities.reduce((s, a) => s + a.caloriesKcal, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>

        {/* ── HEADER ── */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {user?.profilePic
              ? <Image source={{ uri: user.profilePic }} style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: t.accent }} />
              : <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: t.accent + '33', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: t.accent + '66' }}>
                  <Text style={{ fontSize: 20 }}>👤</Text>
                </View>
            }
            <View>
              <Text style={{ color: t.accent, fontSize: 22, fontWeight: '900' }}>AuraFit</Text>
              <Text style={{ color: t.textSub, fontSize: 11 }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </Text>
            </View>
          </View>
          {/* Streak top-right */}
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: t.danger + '20', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: t.danger + '40' }}>
              <Text style={{ fontSize: 14 }}>🔥</Text>
              <Text style={{ color: t.danger, fontWeight: '800', fontSize: 13 }}>{streak}</Text>
              <Text style={{ color: t.danger, fontSize: 10 }}>streak</Text>
            </View>
            <Text style={{ color: t.accent, fontSize: 11, fontWeight: '700' }}>⚡ Lv.{level} · {xp} XP</Text>
          </View>
        </View>

        {/* XP Bar */}
        <View style={{ height: 4, backgroundColor: t.border, borderRadius: 2, overflow: 'hidden', marginBottom: 16 }}>
          <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={{ height: 4, width: `${xpPct * 100}%` }} />
        </View>

        {/* ── LIVE STEPS HERO ── */}
        <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 20, marginBottom: 14, elevation: 8, shadowColor: t.grad1, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16 }}>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>
            {isTracking ? '● LIVE STEPS' : "TODAY'S STEPS"}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginBottom: 12 }}>
            <Text style={{ color: '#fff', fontSize: 52, fontWeight: '900', lineHeight: 56 }}>{steps.toLocaleString()}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 15, marginBottom: 8 }}>/ {(goal?.stepsTarget ?? 10000).toLocaleString()}</Text>
          </View>
          {/* Step progress bar */}
          <View style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 3, overflow: 'hidden', marginBottom: 12 }}>
            <View style={{ height: 6, width: `${Math.min(100, (steps / (goal?.stepsTarget ?? 10000)) * 100)}%`, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 3 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 20 }}>
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 9, textTransform: 'uppercase' }}>Calories</Text>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{stepCals.toFixed(0)} kcal</Text>
            </View>
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 9, textTransform: 'uppercase' }}>Distance</Text>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{(steps * 0.00078).toFixed(2)} km</Text>
            </View>
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 9, textTransform: 'uppercase' }}>Goal</Text>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{Math.round((steps / (goal?.stepsTarget ?? 10000)) * 100)}%</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── HEART RATE + WATER ROW ── */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>

          {/* Heart Rate */}
          <GlassCard glow={hrZone?.color ?? t.danger} style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <Text style={{ fontSize: 18 }}>❤️</Text>
              {hrZone && (
                <View style={{ backgroundColor: hrZone.color + '22', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 }}>
                  <Text style={{ color: hrZone.color, fontSize: 9, fontWeight: '700' }}>{hrZone.label}</Text>
                </View>
              )}
            </View>
            <Text style={{ color: heartRate ? t.danger : t.textMuted, fontSize: 32, fontWeight: '900', lineHeight: 36 }}>
              {heartRate ?? '--'}
            </Text>
            <Text style={{ color: t.textSub, fontSize: 11, marginTop: 2 }}>bpm</Text>
          </GlassCard>

          {/* Water Level */}
          <GlassCard glow={t.info} style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <Text style={{ fontSize: 18 }}>💧</Text>
              <Text style={{ color: t.info, fontSize: 9, fontWeight: '700' }}>{waterPct}%</Text>
            </View>
          {/* Water Level — fixed fill using absolute positioning */}
          <View style={{ height: 48, backgroundColor: t.border, borderRadius: 10, overflow: 'hidden', marginBottom: 6, position: 'relative' }}>
            {/* Fill bar from bottom */}
            <View style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              height: `${Math.max(waterPct, 0)}%`,
              backgroundColor: t.info + '99',
              borderRadius: 10,
            }} />
            {/* Text overlay */}
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: t.text, fontSize: 14, fontWeight: '900' }}>{waterMl} ml</Text>
            </View>
          </View>
          <Text style={{ color: t.textSub, fontSize: 10 }}>{waterPct}% of {waterTarget}ml</Text>
          </GlassCard>

        </View>

        {/* ── CALORIES + RECOVERY ROW ── */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
          <GlassCard glow={t.danger} style={{ flex: 1 }}>
            <Text style={{ fontSize: 18, marginBottom: 4 }}>🔥</Text>
            <Text style={{ color: t.danger, fontSize: 28, fontWeight: '900' }}>{totalCals.toFixed(0)}</Text>
            <Text style={{ color: t.textSub, fontSize: 11 }}>kcal burned</Text>
            <View style={{ height: 4, backgroundColor: t.border, borderRadius: 2, overflow: 'hidden', marginTop: 8 }}>
              <View style={{ height: 4, width: `${Math.min(100, (totalCals / (goal?.caloriesTarget ?? 500)) * 100)}%`, backgroundColor: t.danger, borderRadius: 2 }} />
            </View>
          </GlassCard>
          <GlassCard glow={rcColor} style={{ flex: 1 }}>
            <Text style={{ fontSize: 18, marginBottom: 4 }}>⚡</Text>
            <Text style={{ color: rcColor, fontSize: 28, fontWeight: '900' }}>{rc.score}</Text>
            <Text style={{ color: rcColor, fontSize: 11, fontWeight: '700' }}>{rc.status}</Text>
          </GlassCard>
        </View>

        {/* ── PROGRESS RINGS ── */}
        <GlassCard style={{ marginBottom: 14 }}>
          <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 14, textTransform: 'uppercase' }}>Today's Goals</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            <ProgressRing percentage={progress.steps}    label="Steps"    color={t.accent}  size={72} />
            <ProgressRing percentage={progress.calories} label="Calories" color={t.danger}  size={72} />
            <ProgressRing percentage={progress.water}    label="Water"    color={t.info}    size={72} />
            <ProgressRing percentage={progress.sleep}    label="Sleep"    color={t.warning} size={72} />
          </View>
        </GlassCard>

        {/* ── QUICK WATER ADD ── */}
        <GlassCard glow={t.info} style={{ marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Text style={{ fontSize: 16 }}>💧</Text>
            <Text style={{ color: t.text, fontSize: 14, fontWeight: '700' }}>Quick Add Water</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[150, 250, 350, 500].map((ml) => (
              <TouchableOpacity key={ml} activeOpacity={0.75}
                style={{ flex: 1, backgroundColor: t.info + '18', borderRadius: 12, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: t.info + '33' }}
                onPress={async () => {
                  if (!user) return;
                  const { v4: uuid } = await import('uuid');
                  const { LocalRepository } = await import('../../data/local/LocalRepository');
                  const { useStore: store } = await import('../../store');
                  const today = new Date().toISOString().split('T')[0];
                  const m = store.getState().metrics;
                  const updated = { id: m?.id ?? uuid(), userId: user.id, date: today, weightKg: m?.weightKg, bmi: m?.bmi, heartRate: m?.heartRate, steps: m?.steps ?? 0, waterMl: (m?.waterMl ?? 0) + ml, source: 'manual' as const };
                  await LocalRepository.upsertMetrics(updated);
                  store.getState().setMetrics(updated);
                }}>
                <Text style={{ color: t.info, fontSize: 13, fontWeight: '800' }}>+{ml}</Text>
                <Text style={{ color: t.textMuted, fontSize: 9 }}>ml</Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>

        {/* Recovery tip */}
        <GlassCard style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Text style={{ fontSize: 16 }}>💡</Text>
          <Text style={{ color: t.textSub, fontSize: 13, lineHeight: 20, flex: 1 }}>{rc.tip}</Text>
        </GlassCard>

      </ScrollView>
      <FAB onPress={() => setShowLog(true)} />
      <LogWorkoutModal visible={showLog} onClose={() => setShowLog(false)} />
    </SafeAreaView>
  );
}
