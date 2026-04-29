import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, SafeAreaView,
  ScrollView, Switch, Alert, Image, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';
import { GlassCard } from '../../components/GlassCard';
import { v4 as uuid } from 'uuid';
import { calcBMI, bmiCategory, calcDailyWaterMl, calcDailyCalorieTarget } from '../../core/engines/HealthCalculator';

const { width } = Dimensions.get('window');
const CHART_W = width - 56;

export function ProfileScreen() {
  const { user, setUser, xp, streak, achievements, activities, sleep } = useStore();
  const { theme: t, isDark, toggleTheme } = useTheme();
  const [name, setName]       = useState(user?.name ?? '');
  const [weight, setWeight]   = useState(user?.weightKg?.toString() ?? '');
  const [height, setHeight]   = useState(user?.heightCm?.toString() ?? '');
  const [focused, setFocused] = useState<string | null>(null);
  const [saved, setSaved]     = useState(false);
  const [tab, setTab]         = useState<'profile' | 'analytics'>('profile');

  const level        = Math.floor(xp / 200) + 1;
  const unlockedCount = achievements.filter((a) => a.unlockedAt).length;
  const bmi          = user?.weightKg && user?.heightCm ? calcBMI(user.weightKg, user.heightCm) : null;
  const bmiCat       = bmi ? bmiCategory(bmi) : null;
  const waterTarget  = user?.weightKg ? calcDailyWaterMl(user.weightKg) : 2500;
  const calTarget    = user?.weightKg && user?.heightCm ? calcDailyCalorieTarget(user.weightKg, user.heightCm) : 500;

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed to pick a photo'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      setUser({ ...(user ?? { id: uuid(), email: '', name: name || 'User' }), profilePic: result.assets[0].uri });
    }
  }

  function save() {
    const w = parseFloat(weight), h = parseFloat(height);
    if (!name.trim()) { Alert.alert('Name is required'); return; }
    setUser({ id: user?.id ?? uuid(), email: user?.email ?? '', name: name.trim(), weightKg: isNaN(w) ? undefined : w, heightCm: isNaN(h) ? undefined : h, profilePic: user?.profilePic });
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  }

  const inputStyle = (field: string) => ({
    backgroundColor: focused === field ? t.card : t.bg,
    color: t.text, borderRadius: 14, padding: 14, fontSize: 15,
    borderWidth: 1.5, borderColor: focused === field ? t.accent : t.border,
  });

  // Analytics data
  const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weekCalories = DAY_LABELS.map((_, i) =>
    activities.filter((a) => new Date(a.recordedAt).getDay() === (i + 1) % 7).reduce((s, a) => s + a.caloriesKcal, 0)
  );
  const maxCal = Math.max(...weekCalories, 1);
  const totalWorkouts = activities.length;
  const totalCalBurned = activities.reduce((s, a) => s + a.caloriesKcal, 0);
  const avgSleep = sleep.length ? (sleep.reduce((s, sl) => s + sl.durationMin, 0) / sleep.length / 60).toFixed(1) : '--';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>

        {/* Hero */}
        <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 24, marginBottom: 16, elevation: 8, shadowColor: t.grad1, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            {/* Profile pic with tap to change */}
            <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
              {user?.profilePic
                ? <Image source={{ uri: user.profilePic }} style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 3, borderColor: 'rgba(255,255,255,0.6)' }} />
                : <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)' }}>
                    <Text style={{ fontSize: 30 }}>👤</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 9, marginTop: 2 }}>tap to set</Text>
                  </View>
              }
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{user?.name || 'Your Name'}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 }}>{user?.email || 'Set up your profile'}</Text>
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '700' }}>⚡ Lv.{level}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '700' }}>🔥 {streak}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '700' }}>🏆 {unlockedCount}</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Tab switcher */}
        <View style={{ flexDirection: 'row', backgroundColor: t.cardSolid, borderRadius: 14, padding: 4, marginBottom: 16, borderWidth: 1, borderColor: t.border }}>
          {(['profile', 'analytics'] as const).map((tb) => (
            <TouchableOpacity key={tb} activeOpacity={0.8}
              style={{ flex: 1, borderRadius: 11, overflow: 'hidden' }}
              onPress={() => setTab(tb)}>
              {tab === tb
                ? <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 10, alignItems: 'center' }}>
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{tb === 'profile' ? '👤 Profile' : '📊 Analytics'}</Text>
                  </LinearGradient>
                : <View style={{ paddingVertical: 10, alignItems: 'center' }}>
                    <Text style={{ color: t.textSub, fontSize: 14 }}>{tb === 'profile' ? '👤 Profile' : '📊 Analytics'}</Text>
                  </View>
              }
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'profile' ? (
          <>
            {/* Theme Toggle */}
            <GlassCard style={{ marginBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={{ fontSize: 22 }}>{isDark ? '🌙' : '☀️'}</Text>
                <View>
                  <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
                  <Text style={{ color: t.textSub, fontSize: 12 }}>Switch appearance</Text>
                </View>
              </View>
              <Switch value={isDark} onValueChange={toggleTheme} trackColor={{ false: t.border, true: t.accent + '88' }} thumbColor={isDark ? t.accent : t.textMuted} />
            </GlassCard>

            {/* Form */}
            <GlassCard style={{ marginBottom: 14 }}>
              <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 }}>Personal Info</Text>

              <Text style={{ color: t.textSub, fontSize: 12, marginBottom: 6 }}>Display Name</Text>
              <TextInput style={inputStyle('name')} value={name} onChangeText={setName} placeholderTextColor={t.textMuted} placeholder="Your name" onFocus={() => setFocused('name')} onBlur={() => setFocused(null)} />

              <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.textSub, fontSize: 12, marginBottom: 6 }}>Weight (kg)</Text>
                  <TextInput style={inputStyle('weight')} value={weight} onChangeText={setWeight} keyboardType="numeric" placeholderTextColor={t.textMuted} placeholder="70" onFocus={() => setFocused('weight')} onBlur={() => setFocused(null)} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.textSub, fontSize: 12, marginBottom: 6 }}>Height (cm)</Text>
                  <TextInput style={inputStyle('height')} value={height} onChangeText={setHeight} keyboardType="numeric" placeholderTextColor={t.textMuted} placeholder="175" onFocus={() => setFocused('height')} onBlur={() => setFocused(null)} />
                </View>
              </View>

              <TouchableOpacity onPress={save} activeOpacity={0.85} style={{ borderRadius: 14, overflow: 'hidden', marginTop: 20, elevation: 6 }}>
                <LinearGradient colors={saved ? [t.success, t.success + 'cc'] : [t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 16, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{saved ? '✓  Saved!' : 'Save Profile'}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </GlassCard>

            {/* BMI Card */}
            {bmi && bmiCat && (
              <GlassCard glow={bmiCat.color} style={{ marginBottom: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Text style={{ fontSize: 18 }}>⚖️</Text>
                  <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>BMI</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                  <View>
                    <Text style={{ color: bmiCat.color, fontSize: 40, fontWeight: '900' }}>{bmi}</Text>
                    <View style={{ backgroundColor: bmiCat.color + '22', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: bmiCat.color + '55', marginTop: 4 }}>
                      <Text style={{ color: bmiCat.color, fontSize: 12, fontWeight: '700' }}>{bmiCat.label}</Text>
                    </View>
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={{ color: t.textSub, fontSize: 11 }}>💧 Water target: {waterTarget}ml/day</Text>
                    <Text style={{ color: t.textSub, fontSize: 11 }}>🔥 Calorie target: {calTarget} kcal/day</Text>
                    <Text style={{ color: t.textSub, fontSize: 11 }}>📏 Height: {user?.heightCm}cm · Weight: {user?.weightKg}kg</Text>
                  </View>
                </View>
              </GlassCard>
            )}
          </>
        ) : (
          <>
            {/* Analytics Tab */}
            {/* Summary stats */}
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
              {[
                { icon: '🏋️', label: 'Workouts', value: totalWorkouts.toString(), color: t.accent },
                { icon: '🔥', label: 'Total kcal', value: totalCalBurned.toFixed(0), color: t.danger },
                { icon: '🌙', label: 'Avg Sleep', value: `${avgSleep}h`, color: '#7C6FFF' },
              ].map(({ icon, label, value, color }) => (
                <GlassCard key={label} glow={color} style={{ flex: 1, alignItems: 'center', paddingVertical: 14 }}>
                  <Text style={{ fontSize: 20, marginBottom: 4 }}>{icon}</Text>
                  <Text style={{ color, fontSize: 18, fontWeight: '800' }}>{value}</Text>
                  <Text style={{ color: t.textMuted, fontSize: 10, marginTop: 2 }}>{label}</Text>
                </GlassCard>
              ))}
            </View>

            {/* Weekly calorie bar chart */}
            <GlassCard glow={t.danger} style={{ marginBottom: 14 }}>
              <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 14 }}>Weekly Calories Burned</Text>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 6 }}>
                {weekCalories.map((val, i) => (
                  <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                    <Text style={{ color: t.textMuted, fontSize: 8 }}>{val > 0 ? Math.round(val) : ''}</Text>
                    <LinearGradient colors={[t.danger, t.warning]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
                      style={{ width: '100%', height: Math.max(4, (val / maxCal) * 80), borderRadius: 5 }} />
                    <Text style={{ color: t.textSub, fontSize: 9 }}>{DAY_LABELS[i]}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>

            {/* Sleep quality breakdown */}
            <GlassCard glow={'#7C6FFF'} style={{ marginBottom: 14 }}>
              <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 14 }}>Sleep Sessions</Text>
              {sleep.length === 0
                ? <Text style={{ color: t.textMuted, fontSize: 13, textAlign: 'center', paddingVertical: 16 }}>No sleep data yet. Log your sleep!</Text>
                : sleep.slice(-5).reverse().map((s) => {
                    const qColors: Record<string, string> = { poor: '#FF6B9D', fair: '#FFD166', good: '#4CC9F0', deep: '#7C6FFF' };
                    return (
                      <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.border }}>
                        <Text style={{ color: t.text, fontSize: 13, fontWeight: '600' }}>{(s.durationMin / 60).toFixed(1)}h</Text>
                        <View style={{ backgroundColor: (qColors[s.quality] ?? t.accent) + '22', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
                          <Text style={{ color: qColors[s.quality] ?? t.accent, fontSize: 11, fontWeight: '700', textTransform: 'capitalize' }}>{s.quality}</Text>
                        </View>
                        <Text style={{ color: t.textMuted, fontSize: 11 }}>{new Date(s.startTime).toLocaleDateString()}</Text>
                      </View>
                    );
                  })
              }
            </GlassCard>

            {/* Activity history */}
            <GlassCard>
              <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 14 }}>Recent Workouts</Text>
              {activities.length === 0
                ? <Text style={{ color: t.textMuted, fontSize: 13, textAlign: 'center', paddingVertical: 16 }}>No workouts yet. Log your first workout!</Text>
                : activities.slice(-5).reverse().map((a) => (
                    <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.border }}>
                      <Text style={{ color: t.text, fontSize: 13, fontWeight: '600', textTransform: 'capitalize' }}>{a.activityType}</Text>
                      <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>{a.durationMin.toFixed(0)} min</Text>
                      <Text style={{ color: t.danger, fontSize: 12, fontWeight: '700' }}>{a.caloriesKcal.toFixed(0)} kcal</Text>
                    </View>
                  ))
              }
            </GlassCard>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
