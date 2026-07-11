import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useThemeColors } from '@/hooks/useSettings';
import { usePWAInstallPrompt } from '@/hooks/usePWAInstall';
import { spacing, radius } from '@/lib/theme';
import { isWeb } from '@/lib/webMobileStyles';

export function PWAInstallBanner() {
  const colors = useThemeColors();
  const { canInstall, promptInstall } = usePWAInstallPrompt();

  if (!canInstall || !isWeb) {
    return null;
  }

  return (
    <View style={[styles.banner, { backgroundColor: colors.tealDark }]}>
      <Text style={styles.text}>Install app for a better experience</Text>
      <Pressable 
        style={({ pressed }) => [
          styles.button, 
          { backgroundColor: '#FFFFFF' },
          pressed && { opacity: 0.85 }
        ]} 
        onPress={promptInstall}>
        <Text style={[styles.buttonText, { color: colors.tealDark }]}>Install</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: '#FFFFFF',
    flex: 1,
  },
  button: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  buttonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    letterSpacing: 0.2,
  },
});