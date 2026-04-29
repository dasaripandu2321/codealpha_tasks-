/**
 * Auth service — wraps Firebase Auth with AsyncStorage persistence.
 * Swap the stub with real @react-native-firebase/auth once
 * google-services.json / GoogleService-Info.plist are added.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../core/interfaces/User';

const USER_KEY = '@aurafit_user';

// ── Stub (replace with real Firebase Auth calls) ──────────────────
const firebaseAuth = {
  signInWithEmailAndPassword: async (email: string, _password: string) => ({
    user: { uid: 'stub-uid-' + email, email },
  }),
  createUserWithEmailAndPassword: async (email: string, _password: string) => ({
    user: { uid: 'stub-uid-' + email, email },
  }),
  signOut: async () => {},
};
// ─────────────────────────────────────────────────────────────────

export class AuthService {
  static async signIn(email: string, password: string): Promise<User> {
    const { user } = await firebaseAuth.signInWithEmailAndPassword(email, password);
    const profile: User = { id: user.uid, email: user.email ?? email, name: '' };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(profile));
    return profile;
  }

  static async register(email: string, password: string): Promise<User> {
    const { user } = await firebaseAuth.createUserWithEmailAndPassword(email, password);
    const profile: User = { id: user.uid, email: user.email ?? email, name: '' };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(profile));
    return profile;
  }

  static async signOut(): Promise<void> {
    await firebaseAuth.signOut();
    await AsyncStorage.removeItem(USER_KEY);
  }

  static async getStoredUser(): Promise<User | null> {
    try {
      const raw = await AsyncStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}
