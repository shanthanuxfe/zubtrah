import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors, type AppColors, screenBackgrounds } from '@/lib/theme';
import { supabase, type Subscription } from '@/lib/supabase';
import { syncAllNotifications } from '@/lib/notifications';
import { Session } from '@supabase/supabase-js';

const STORAGE_KEY = 'app_settings_v1';

export type AppSettings = {
  notifications: boolean;
  reminderDays: number;
  currency: string;
  darkMode: boolean;
  userName: string;
  userEmail: string;
  userPhoto: string | null;
};

export const DEFAULT_SETTINGS: AppSettings = {
  notifications: true,
  reminderDays: 3,
  currency: 'USD $',
  darkMode: false,
  userName: 'J.Shasha',
  userEmail: 'Shasha***@gmail.com',
  userPhoto: null,
};

type SettingsContextValue = {
  settings: AppSettings;
  update: (patch: Partial<AppSettings>) => void;
  colors: AppColors;
  // True until settings have been loaded from AsyncStorage
  hydrated: boolean;
  session: Session | null;
  isAuthenticated: boolean;
  subscriptions: Subscription[];
  setSubscriptions: (subs: Subscription[]) => void;
  login: (email: string, password: string) => Promise<{ error: Error | null }>;
  signup: (email: string, password: string, name: string) => Promise<{ error: Error | null }>;
  logout: () => Promise<void>;
  clearSubscriptions: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  // Load from AsyncStorage on mount
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AppSettings>;
          // Merge with defaults so new fields don't break old saves
          setSettings((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        // Ignore — fall back to defaults
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  const update = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      // Fire-and-forget persistence — never block UI
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const colors = useMemo(
    () => (settings.darkMode ? darkColors : lightColors),
    [settings.darkMode]
  );

  // Auth state management
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      return { error: error ? new Error(error.message) : null };
    } catch (error) {
      return { error: error as Error };
    }
  }, []);

  const signup = useCallback(async (email: string, password: string, name: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            name: name.trim(),
          },
        },
      });
      return { error: error ? new Error(error.message) : null };
    } catch (error) {
      return { error: error as Error };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      // Clear subscriptions from state before logging out
      setSubscriptions([]);
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, []);

  const clearSubscriptions = useCallback(() => {
    setSubscriptions([]);
  }, []);

  const isAuthenticated = session !== null;

  return (
    <SettingsContext.Provider value={{ 
      settings, 
      update, 
      colors, 
      hydrated, 
      session, 
      isAuthenticated,
      subscriptions,
      setSubscriptions,
      login,
      signup,
      logout,
      clearSubscriptions
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}

// Convenience hook — returns the current theme colors
export function useThemeColors(): AppColors {
  return useSettings().colors;
}

// Hook to get screen-specific background color
export function useScreenBackground(screen: keyof typeof screenBackgrounds.light) {
  const { settings } = useSettings();
  return settings.darkMode 
    ? screenBackgrounds.dark[screen] 
    : screenBackgrounds.light[screen];
}

// Hook that keeps scheduled notifications in sync with settings + subscriptions
export function useNotificationSync(subscriptions: Subscription[], skip = false) {
  const { settings, hydrated } = useSettings();

  useEffect(() => {
    if (!hydrated || skip) return;
    syncAllNotifications(subscriptions, settings.notifications, settings.reminderDays);
  }, [
    subscriptions,
    settings.notifications,
    settings.reminderDays,
    hydrated,
    skip,
  ]);
}

// Sync notifications when a subscription is added/edited/deleted.
// Call this right after the Supabase mutation completes, with the latest
// list fetched back from the database.
export async function resyncNotifications(settings: AppSettings): Promise<void> {
  if (!settings.notifications) return;
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return;
  const { data } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', session.user.id);
  await syncAllNotifications(
    (data ?? []) as Subscription[],
    settings.notifications,
    settings.reminderDays
  );
}

// Currency symbol helper
export function getCurrencySymbol(currency: string): string {
  if (currency.includes('€')) return '€';
  if (currency.includes('£')) return '£';
  if (currency.includes('₹')) return '₹';
  if (currency.includes('¥') && currency.startsWith('JPY')) return '¥';
  if (currency.includes('¥') && currency.startsWith('CNY')) return '¥';
  if (currency.includes('₽')) return '₽';
  if (currency.includes('R$')) return 'R$';
  if (currency.includes('AED')) return 'د.إ';
  if (currency.includes('SGD')) return 'S$';
  if (currency.includes('AUD')) return 'A$';
  if (currency.includes('CAD')) return 'C$';
  return '$';
}