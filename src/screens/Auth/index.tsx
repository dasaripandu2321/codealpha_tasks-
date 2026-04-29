import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthService } from '../../services/AuthService';
import { useStore } from '../../store';
import { useTheme } from '../../theme/ThemeContext';

interface Props { onAuth: () => void; }

export function AuthScreen({ onAuth }: Props) {
  const { setUser } = useStore();
  const { theme: t, isDark, toggleTheme } = useTheme();
  const [mode, setMode]       = useState<'login' | 'register'>('login');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  async function handleSubmit() {
    if (!email.trim() || !password.trim()) { Alert.alert('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      const user = mode === 'login'
        ? await AuthService.signIn(email.trim(), password)
        : await AuthService.register(email.trim(), password);
      setUser(user);
      onAuth();
    } catch (e: any) {
      Alert.alert('Auth Error', e.message ?? 'Something went wrong.');
    } finally { setLoading(false); }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }} keyboardShouldPersistTaps="handled">

          {/* Theme toggle */}
          <TouchableOpacity onPress={toggleTheme} style={{ position: 'absolute', top: 16, right: 0, width: 44, height: 44, borderRadius: 22, backgroundColor: t.cardSolid, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.border }}>
            <Text style={{ fontSize: 20 }}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>

          {/* Logo */}
          <View style={{ alignItems: 'center', marginBottom: 40 }}>
            <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{ width: 72, height: 72, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: t.grad1, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 10 }}>
              <Text style={{ fontSize: 36 }}>⚡</Text>
            </LinearGradient>
            <Text style={{ color: t.accent, fontSize: 36, fontWeight: '900', letterSpacing: -1 }}>AuraFit</Text>
            <Text style={{ color: t.textSub, fontSize: 14, marginTop: 4 }}>Your intelligent health companion</Text>
          </View>

          {/* Card */}
          <View style={{ backgroundColor: t.cardSolid, borderRadius: 24, padding: 24, borderWidth: 1, borderColor: t.border, shadowColor: t.accent, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 8 }}>

            {/* Mode tabs */}
            <View style={{ flexDirection: 'row', backgroundColor: t.bg, borderRadius: 14, padding: 4, marginBottom: 24 }}>
              {(['login', 'register'] as const).map((m) => (
                <TouchableOpacity key={m} activeOpacity={0.8}
                  style={{ flex: 1, borderRadius: 11, overflow: 'hidden' }}
                  onPress={() => setMode(m)}>
                  {mode === m
                    ? <LinearGradient colors={[t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 10, alignItems: 'center' }}>
                        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>{m === 'login' ? 'Sign In' : 'Register'}</Text>
                      </LinearGradient>
                    : <View style={{ paddingVertical: 10, alignItems: 'center' }}>
                        <Text style={{ color: t.textSub, fontSize: 14 }}>{m === 'login' ? 'Sign In' : 'Register'}</Text>
                      </View>
                  }
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={{ backgroundColor: focused === 'email' ? t.card : t.bg, color: t.text, borderRadius: 14, padding: 15, fontSize: 15, marginBottom: 12, borderWidth: 1.5, borderColor: focused === 'email' ? t.accent : t.border }}
              placeholder="Email address" placeholderTextColor={t.textMuted}
              autoCapitalize="none" keyboardType="email-address"
              value={email} onChangeText={setEmail}
              onFocus={() => setFocused('email')} onBlur={() => setFocused(null)} />

            <TextInput
              style={{ backgroundColor: focused === 'pass' ? t.card : t.bg, color: t.text, borderRadius: 14, padding: 15, fontSize: 15, marginBottom: 20, borderWidth: 1.5, borderColor: focused === 'pass' ? t.accent : t.border }}
              placeholder="Password" placeholderTextColor={t.textMuted}
              secureTextEntry value={password} onChangeText={setPassword}
              onFocus={() => setFocused('pass')} onBlur={() => setFocused(null)} />

            <TouchableOpacity onPress={handleSubmit} disabled={loading} activeOpacity={0.85} style={{ borderRadius: 14, overflow: 'hidden' }}>
              <LinearGradient colors={loading ? [t.textMuted, t.textMuted] : [t.grad1, t.grad2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={{ padding: 16, alignItems: 'center', shadowColor: t.grad1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12 }}>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>
                  {loading ? 'Please wait…' : mode === 'login' ? '→  Sign In' : '→  Create Account'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')} style={{ marginTop: 20 }}>
            <Text style={{ color: t.textSub, textAlign: 'center', fontSize: 14 }}>
              {mode === 'login' ? 'New here?  ' : 'Have an account?  '}
              <Text style={{ color: t.accent, fontWeight: '700' }}>
                {mode === 'login' ? 'Create account' : 'Sign in'}
              </Text>
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
