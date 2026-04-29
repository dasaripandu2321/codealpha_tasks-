import React from 'react';
import { View, Text, SafeAreaView, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';
import { GlassCard } from '../../components/GlassCard';
import { Achievement } from '../../core/interfaces/Achievement';

export function AchievementsScreen() {
  const { achievements, xp, streak } = useStore();
  const { theme: t } = useTheme();
  const unlocked = achievements.filter((a) => a.unlockedAt);
  const locked   = achievements.filter((a) => !a.unlockedAt);
  const level    = Math.floor(xp / 200) + 1;
  const xpPct    = (xp % 200) / 200;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>

        <Text style={{ color: t.text, fontSize: 26, fontWeight: '900', marginBottom: 4 }}>Achievements</Text>
        <Text style={{ color: t.textSub, fontSize: 13, marginBottom: 20 }}>Your fitness journey milestones</Text>

        {/* XP Hero */}
        <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 24, marginBottom: 20, shadowColor: t.grad1, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '700', letterSpacing: 1 }}>LEVEL</Text>
              <Text style={{ color: '#fff', fontSize: 46, fontWeight: '900', lineHeight: 50 }}>{level}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 8 }}>{xp} XP</Text>
              <View style={{ height: 7, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 4, overflow: 'hidden' }}>
                <View style={{ height: 7, width: `${xpPct * 100}%`, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 4 }} />
              </View>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 5 }}>{200 - (xp % 200)} XP to Level {level + 1}</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 26 }}>🔥</Text>
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900' }}>{streak}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10 }}>streak</Text>
            </View>
          </View>
        </LinearGradient>

        {unlocked.length > 0 && (
          <>
            <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Unlocked · {unlocked.length}</Text>
            {unlocked.map((a) => <AchCard key={a.id} a={a} unlocked />)}
          </>
        )}

        <Text style={{ color: t.textSub, fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12, marginTop: 8 }}>Locked · {locked.length}</Text>
        {locked.map((a) => <AchCard key={a.id} a={a} unlocked={false} />)}
      </ScrollView>
    </SafeAreaView>
  );
}

function AchCard({ a, unlocked }: { a: Achievement; unlocked: boolean }) {
  const { theme: t } = useTheme();
  return (
    <GlassCard glow={unlocked ? t.accent : undefined} style={{ marginBottom: 10, opacity: unlocked ? 1 : 0.5, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <View style={{ width: 50, height: 50, borderRadius: 15, backgroundColor: unlocked ? t.accent + '22' : t.border, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: unlocked ? t.accent + '44' : 'transparent' }}>
        <Text style={{ fontSize: 24 }}>{a.icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>{a.title}</Text>
        <Text style={{ color: t.textSub, fontSize: 12, marginTop: 2 }}>{a.description}</Text>
        {a.unlockedAt && <Text style={{ color: t.accent, fontSize: 11, marginTop: 3 }}>✓ {new Date(a.unlockedAt).toLocaleDateString()}</Text>}
      </View>
      {unlocked
        ? <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 }}>
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>+{a.xp} XP</Text>
          </LinearGradient>
        : <View style={{ borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: t.border }}>
            <Text style={{ color: t.textMuted, fontSize: 12, fontWeight: '700' }}>+{a.xp} XP</Text>
          </View>
      }
    </GlassCard>
  );
}
