import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, Alert, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { v4 as uuid } from 'uuid';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';
import { GlassCard } from '../../components/GlassCard';
import { SensorService } from '../../services/SensorService';
import { LocalRepository } from '../../data/local/LocalRepository';
import { getMetValue, calculateCalories, MET_VALUES } from '../../core/algorithms/MetCalculator';
import { caloriesFromSteps, heartRateZones, getHRZone, calcDailyWaterMl } from '../../core/engines/HealthCalculator';

const ACTIVITY_ICONS: Record<string, string> = {
  running: '🏃', cycling: '🚴', walking: '🚶', swimming: '🏊',
  yoga: '🧘', hiit: '⚡', weightlifting: '🏋️', basketball: '🏀', football: '⚽', rest: '😴',
};

function formatTime(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function ActivityScreen() {
  const { user, metrics, setMetrics, addActivity, liveSteps, setLiveSteps,
          isTracking, setIsTracking, sessionCalories, setSessionCalories,
          sessionDurationSec, setSessionDuration, goal } = useStore();
  const { theme: t } = useTheme();

  const [activityType, setActivityType] = useState('walking');
  const [hrInput, setHrInput]           = useState('');
  const [startSteps, setStartSteps]     = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const weightKg   = user?.weightKg ?? 70;
  const stepsToday = metrics?.steps ?? 0;
  const stepCalories = caloriesFromSteps(stepsToday, weightKg);
  const waterTarget  = user?.weightKg ? calcDailyWaterMl(user.weightKg) : 2500;
  const waterDrank   = metrics?.waterMl ?? 0;
  const waterPct     = Math.min(100, Math.round((waterDrank / waterTarget) * 100));
  const currentHR    = metrics?.heartRate;
  const hrZone       = currentHR ? getHRZone(currentHR) : null;
  const zones        = heartRateZones();
  const sessionSteps = Math.max(0, liveSteps - startSteps);

  // Start tracking
  async function startTracking() {
    const available = await SensorService.isAvailable();
    const initial = available ? await SensorService.getStepsToday() : 0;
    setStartSteps(initial);
    setLiveSteps(initial);
    setSessionCalories(0);
    setSessionDuration(0);
    setIsTracking(true);

    if (available) {
      SensorService.startStepTracking((steps) => {
        setLiveSteps(steps);
        const sessionS = steps - initial;
        const kcal = caloriesFromSteps(Math.max(0, sessionS), weightKg);
        setSessionCalories(kcal);
        // update metrics
        if (user) {
          const today = new Date().toISOString().split('T')[0];
          const updated = {
            id: metrics?.id ?? uuid(), userId: user.id, date: today,
            weightKg: metrics?.weightKg, bmi: metrics?.bmi,
            heartRate: metrics?.heartRate, waterMl: metrics?.waterMl ?? 0,
            steps, source: 'sensor' as const,
          };
          LocalRepository.upsertMetrics(updated);
          setMetrics(updated);
        }
      });
    }

    timerRef.current = setInterval(() => {
      setSessionDuration(useStore.getState().sessionDurationSec + 1);
    }, 1000);
  }

  // Stop tracking
  async function stopTracking() {
    SensorService.stopStepTracking();
    if (timerRef.current) clearInterval(timerRef.current);
    setIsTracking(false);

    if (sessionDurationSec > 10 && user?.weightKg) {
      const durationMin = sessionDurationSec / 60;
      const met = getMetValue(activityType);
      const kcal = calculateCalories(met, user.weightKg, durationMin);
      const activity = {
        id: uuid(), userId: user.id, source: 'sensor' as const,
        activityType, metValue: met, durationMin,
        caloriesKcal: kcal, recordedAt: Date.now(),
      };
      await LocalRepository.insertActivity(activity);
      addActivity(activity);
      Alert.alert('Workout Saved! 🎉', `${activityType} · ${Math.round(durationMin)} min · ${kcal} kcal`);
    }
    setSessionDuration(0);
    setSessionCalories(0);
  }

  // Save heart rate
  function saveHeartRate() {
    const hr = parseInt(hrInput);
    if (!hr || hr < 30 || hr > 220) { Alert.alert('Enter a valid heart rate (30–220)'); return; }
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];
    const updated = {
      id: metrics?.id ?? uuid(), userId: user.id, date: today,
      weightKg: metrics?.weightKg, bmi: metrics?.bmi,
      waterMl: metrics?.waterMl ?? 0, steps: metrics?.steps ?? 0,
      heartRate: hr, source: 'manual' as const,
    };
    LocalRepository.upsertMetrics(updated);
    setMetrics(updated);
    setHrInput('');
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      SensorService.stopStepTracking();
    };
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>

        {/* Header */}
        <Text style={{ color: t.text, fontSize: 26, fontWeight: '900', marginBottom: 4 }}>Activity</Text>
        <Text style={{ color: t.textSub, fontSize: 13, marginBottom: 20 }}>Track your movement in real time</Text>

        {/* ── LIVE STEP COUNTER ─────────────────────────── */}
        <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 24, marginBottom: 16, shadowColor: t.grad1, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 }}>
          <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
            {isTracking ? '● LIVE TRACKING' : 'TODAY\'S STEPS'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 4 }}>
            <Text style={{ color: '#fff', fontSize: 56, fontWeight: '900', lineHeight: 60 }}>
              {isTracking ? sessionSteps.toLocaleString() : stepsToday.toLocaleString()}
            </Text>
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, marginBottom: 8 }}>steps</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 20, marginBottom: 20 }}>
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>CALORIES</Text>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>
                {isTracking ? sessionCalories.toFixed(0) : stepCalories.toFixed(0)} kcal
              </Text>
            </View>
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>DISTANCE</Text>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>
                {((isTracking ? sessionSteps : stepsToday) * 0.00078).toFixed(2)} km
              </Text>
            </View>
            {isTracking && (
              <View>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10 }}>TIME</Text>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>{formatTime(sessionDurationSec)}</Text>
              </View>
            )}
          </View>

          {/* Activity type selector */}
          {!isTracking && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {Object.keys(MET_VALUES).map((tp) => (
                <TouchableOpacity key={tp} activeOpacity={0.75}
                  style={{ borderWidth: 1.5, borderColor: activityType === tp ? '#fff' : 'rgba(255,255,255,0.3)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8, backgroundColor: activityType === tp ? 'rgba(255,255,255,0.25)' : 'transparent', flexDirection: 'row', alignItems: 'center', gap: 5 }}
                  onPress={() => setActivityType(tp)}>
                  <Text style={{ fontSize: 14 }}>{ACTIVITY_ICONS[tp] ?? '🏃'}</Text>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: activityType === tp ? '800' : '400', textTransform: 'capitalize' }}>{tp}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {/* Start / Stop button */}
          <TouchableOpacity onPress={isTracking ? stopTracking : startTracking} activeOpacity={0.85}
            style={{ backgroundColor: isTracking ? 'rgba(255,100,100,0.9)' : 'rgba(255,255,255,0.25)', borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 2, borderColor: isTracking ? 'rgba(255,100,100,0.5)' : 'rgba(255,255,255,0.5)' }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '900' }}>
              {isTracking ? '⏹  Stop & Save' : '▶  Start Tracking'}
            </Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* ── STEP GOAL PROGRESS ───────────────────────── */}
        <GlassCard style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 20 }}>👟</Text>
              <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>Step Goal</Text>
            </View>
            <Text style={{ color: t.accent, fontSize: 14, fontWeight: '800' }}>
              {stepsToday.toLocaleString()} / {(goal?.stepsTarget ?? 10000).toLocaleString()}
            </Text>
          </View>
          <View style={{ height: 10, backgroundColor: t.border, borderRadius: 5, overflow: 'hidden' }}>
            <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={{ height: 10, width: `${Math.min(100, (stepsToday / (goal?.stepsTarget ?? 10000)) * 100)}%`, borderRadius: 5 }} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            {[2500, 5000, 7500, 10000].map((milestone) => (
              <View key={milestone} style={{ alignItems: 'center' }}>
                <View style={{ width: 2, height: 6, backgroundColor: stepsToday >= milestone ? t.accent : t.border, marginBottom: 3 }} />
                <Text style={{ color: stepsToday >= milestone ? t.accent : t.textMuted, fontSize: 9 }}>{(milestone / 1000).toFixed(1)}k</Text>
              </View>
            ))}
          </View>
        </GlassCard>

        {/* ── HEART RATE ───────────────────────────────── */}
        <GlassCard glow={t.danger} style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Text style={{ fontSize: 20 }}>❤️</Text>
            <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>Heart Rate</Text>
            {hrZone && (
              <View style={{ backgroundColor: hrZone.color + '22', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: hrZone.color + '55', marginLeft: 'auto' }}>
                <Text style={{ color: hrZone.color, fontSize: 11, fontWeight: '700' }}>{hrZone.label}</Text>
              </View>
            )}
          </View>

          {/* Current BPM display */}
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ color: currentHR ? t.danger : t.textMuted, fontSize: 52, fontWeight: '900', lineHeight: 56 }}>
              {currentHR ?? '--'}
            </Text>
            <Text style={{ color: t.textSub, fontSize: 13 }}>bpm</Text>
          </View>

          {/* HR Zones */}
          <View style={{ gap: 6, marginBottom: 14 }}>
            {Object.values(zones).filter((z) => typeof z === 'object' && 'label' in z).map((zone: any) => {
              const active = currentHR && currentHR >= zone.min && currentHR <= zone.max;
              return (
                <View key={zone.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: zone.color }} />
                  <Text style={{ color: active ? zone.color : t.textSub, fontSize: 12, fontWeight: active ? '700' : '400', flex: 1 }}>{zone.label}</Text>
                  <Text style={{ color: t.textMuted, fontSize: 11 }}>{zone.min}–{zone.max} bpm</Text>
                </View>
              );
            })}
          </View>

          {/* Manual HR input */}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              style={{ flex: 1, backgroundColor: t.bg, color: t.text, borderRadius: 12, padding: 12, fontSize: 16, fontWeight: '700', borderWidth: 1.5, borderColor: t.border, textAlign: 'center' }}
              keyboardType="numeric" placeholder="Enter BPM" placeholderTextColor={t.textMuted}
              value={hrInput} onChangeText={setHrInput} maxLength={3} />
            <TouchableOpacity onPress={saveHeartRate} activeOpacity={0.85}
              style={{ borderRadius: 12, overflow: 'hidden', shadowColor: t.danger, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }}>
              <LinearGradient colors={[t.danger, t.danger + 'cc']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={{ paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>Save</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </GlassCard>

        {/* ── WATER INTAKE ─────────────────────────────── */}
        <GlassCard glow={t.info} style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Text style={{ fontSize: 20 }}>💧</Text>
            <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>Water Intake</Text>
            <View style={{ marginLeft: 'auto', backgroundColor: t.info + '22', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: t.info + '44' }}>
              <Text style={{ color: t.info, fontSize: 11, fontWeight: '700' }}>Target: {waterTarget}ml</Text>
            </View>
          </View>

          {/* Wave progress */}
          <View style={{ alignItems: 'center', marginBottom: 14 }}>
            <View style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: t.info + '44', overflow: 'hidden', backgroundColor: t.border, justifyContent: 'flex-end' }}>
              <View style={{ height: `${waterPct}%`, backgroundColor: t.info + '66', width: '100%' }} />
              <View style={{ position: 'absolute', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: t.text, fontSize: 18, fontWeight: '900' }}>{waterPct}%</Text>
                <Text style={{ color: t.textSub, fontSize: 10 }}>{waterDrank}ml</Text>
              </View>
            </View>
            {user?.weightKg && (
              <Text style={{ color: t.textMuted, fontSize: 11, marginTop: 8, textAlign: 'center' }}>
                Based on your weight ({user.weightKg}kg) · {waterTarget}ml daily target
              </Text>
            )}
          </View>

          {/* Quick add buttons */}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[150, 250, 350, 500].map((ml) => (
              <TouchableOpacity key={ml} activeOpacity={0.75}
                style={{ flex: 1, backgroundColor: t.info + '18', borderRadius: 12, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: t.info + '33' }}
                onPress={async () => {
                  if (!user) return;
                  const today = new Date().toISOString().split('T')[0];
                  const updated = { id: metrics?.id ?? uuid(), userId: user.id, date: today, weightKg: metrics?.weightKg, bmi: metrics?.bmi, heartRate: metrics?.heartRate, steps: metrics?.steps ?? 0, waterMl: (metrics?.waterMl ?? 0) + ml, source: 'manual' as const };
                  await LocalRepository.upsertMetrics(updated);
                  setMetrics(updated);
                }}>
                <Text style={{ color: t.info, fontSize: 14, fontWeight: '800' }}>+{ml}</Text>
                <Text style={{ color: t.textMuted, fontSize: 9, marginTop: 2 }}>ml</Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>

        {/* ── CALORIE BURN ─────────────────────────────── */}
        <GlassCard glow={t.danger} style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Text style={{ fontSize: 20 }}>🔥</Text>
            <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>Calories Burned</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1, backgroundColor: t.danger + '15', borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: t.danger + '30' }}>
              <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 4 }}>From Steps</Text>
              <Text style={{ color: t.danger, fontSize: 26, fontWeight: '900' }}>{stepCalories.toFixed(0)}</Text>
              <Text style={{ color: t.textMuted, fontSize: 11 }}>kcal</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: t.warning + '15', borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: t.warning + '30' }}>
              <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 4 }}>Workouts</Text>
              <Text style={{ color: t.warning, fontSize: 26, fontWeight: '900' }}>
                {useStore.getState().activities.reduce((s, a) => s + a.caloriesKcal, 0).toFixed(0)}
              </Text>
              <Text style={{ color: t.textMuted, fontSize: 11 }}>kcal</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: t.success + '15', borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: t.success + '30' }}>
              <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 4 }}>Target</Text>
              <Text style={{ color: t.success, fontSize: 26, fontWeight: '900' }}>{goal?.caloriesTarget?.toFixed(0) ?? '500'}</Text>
              <Text style={{ color: t.textMuted, fontSize: 11 }}>kcal</Text>
            </View>
          </View>
          {/* Total progress bar */}
          <View style={{ marginTop: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ color: t.textSub, fontSize: 12 }}>Total burned today</Text>
              <Text style={{ color: t.danger, fontSize: 12, fontWeight: '700' }}>
                {(stepCalories + useStore.getState().activities.reduce((s, a) => s + a.caloriesKcal, 0)).toFixed(0)} kcal
              </Text>
            </View>
            <View style={{ height: 8, backgroundColor: t.border, borderRadius: 4, overflow: 'hidden' }}>
              <LinearGradient colors={[t.danger, t.warning]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={{ height: 8, width: `${Math.min(100, ((stepCalories + useStore.getState().activities.reduce((s, a) => s + a.caloriesKcal, 0)) / (goal?.caloriesTarget ?? 500)) * 100)}%`, borderRadius: 4 }} />
            </View>
          </View>
        </GlassCard>

        {/* ── BMI CARD ─────────────────────────────────── */}
        {user?.weightKg && user?.heightCm && (() => {
          const { calcBMI, bmiCategory } = require('../../core/engines/HealthCalculator');
          const bmi = calcBMI(user.weightKg, user.heightCm);
          const cat = bmiCategory(bmi);
          return (
            <GlassCard glow={cat.color} style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Text style={{ fontSize: 20 }}>⚖️</Text>
                <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>Body Mass Index</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <View>
                  <Text style={{ color: cat.color, fontSize: 44, fontWeight: '900', lineHeight: 48 }}>{bmi}</Text>
                  <View style={{ backgroundColor: cat.color + '22', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: cat.color + '55', marginTop: 4 }}>
                    <Text style={{ color: cat.color, fontSize: 12, fontWeight: '700' }}>{cat.label}</Text>
                  </View>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  {[{ label: 'Underweight', range: '< 18.5', color: '#4CC9F0' }, { label: 'Normal', range: '18.5–24.9', color: '#06D6A0' }, { label: 'Overweight', range: '25–29.9', color: '#FFD166' }, { label: 'Obese', range: '≥ 30', color: '#FF6B9D' }].map((item) => (
                    <View key={item.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: item.color }} />
                      <Text style={{ color: item.label === cat.label ? item.color : t.textMuted, fontSize: 11, fontWeight: item.label === cat.label ? '700' : '400', flex: 1 }}>{item.label}</Text>
                      <Text style={{ color: t.textMuted, fontSize: 10 }}>{item.range}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </GlassCard>
          );
        })()}

      </ScrollView>
    </SafeAreaView>
  );
}
