import { useEffect, useState } from 'react';
import { Stack, useRouter, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { SettingsProvider, useSettings } from '@/hooks/useSettings';
import { View, ActivityIndicator } from 'react-native';
import { injectWebMobileCSS } from '@/lib/webMobileStyles';

SplashScreen.preventAutoHideAsync();

function StatusBarColor() {
  const { settings } = useSettings();
  return <StatusBar style={settings.darkMode ? 'light' : 'dark'} />;
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, hydrated } = useSettings();
  const pathname = usePathname();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!hydrated) return;

    const inAuthGroup = pathname === '/landing' || pathname === '/login' || pathname === '/signup';
    
    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/landing');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
    
    setIsReady(true);
  }, [isAuthenticated, pathname, hydrated, router]);

  if (!isReady || !hydrated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#E8E4DC' }}>
        <ActivityIndicator size="large" color="#1A6B5A" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  useFrameworkReady();

  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-Medium': Inter_500Medium,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
    'Inter-ExtraBold': Inter_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
    // Inject mobile web CSS optimizations on web platform
    injectWebMobileCSS();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SettingsProvider>
      <AuthGuard>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="landing" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false, animation: 'slide_from_right' }} />
          <Stack.Screen name="signup" options={{ headerShown: false, animation: 'slide_from_right' }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="add-subscription"
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen
            name="about"
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen name="+not-found" />
        </Stack>
      </AuthGuard>
      <StatusBarColor />
    </SettingsProvider>
  );
}