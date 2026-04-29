import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Text } from 'react-native';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AuthScreen } from './src/screens/Auth';
import { LocalRepository } from './src/data/local/LocalRepository';
import { SyncService } from './src/services/SyncService';
import { AuthService } from './src/services/AuthService';
import { useStore } from './src/store';

function Root() {
  const { user, setUser } = useStore();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function bootstrap() {
      try {
        await LocalRepository.init();
        const stored = await AuthService.getStoredUser();
        if (stored) setUser(stored);
      } catch (e: any) {
        setError(e?.message ?? 'Startup failed');
      } finally {
        setLoading(false);
      }
      SyncService.run().catch(() => {});
    }
    bootstrap();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={theme.accent} size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <Text style={{ color: theme.danger, fontSize: 16, textAlign: 'center' }}>⚠️ {error}</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style={theme.statusBar} />
      {user ? <AppNavigator /> : <AuthScreen onAuth={() => {}} />}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Root />
    </ThemeProvider>
  );
}
