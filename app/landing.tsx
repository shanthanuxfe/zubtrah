import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { ServiceLogo } from '@/components/ServiceLogo';
import { useThemeColors, useScreenBackground } from '@/hooks/useSettings';
import { usePageContentStyle, useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { PWAInstallBanner } from '@/components/PWAInstallBanner';
import { spacing, radius, typography } from '@/lib/theme';

const FEATURES = [
  'Track subscriptions',
  'Monthly spending overview',
  'Renewal reminders',
  'Clean and organized dashboard',
] as const;

function NavButton({
  label,
  variant,
  colors,
  onPress,
}: {
  label: string;
  variant: 'primary' | 'outline';
  colors: ReturnType<typeof useThemeColors>;
  onPress?: () => void;
}) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        navButtonStyles.button,
        isPrimary
          ? { 
              backgroundColor: colors.tealDark,
            }
          : {
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.border,
            },
        pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
      ]}>
      <Text
        style={[
          navButtonStyles.label,
          { color: isPrimary ? '#FFFFFF' : colors.tealDark },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

function PhoneMockup({ colors }: { colors: ReturnType<typeof useThemeColors> }) {
  return (
    <View style={[phoneStyles.frame, { borderColor: colors.tealDark, backgroundColor: colors.card }]}>
      <View style={[phoneStyles.notch, { backgroundColor: colors.tealDark }]} />
      <View style={[phoneStyles.screen, { backgroundColor: colors.bg }]}>
        <Text style={[phoneStyles.greeting, { color: colors.tealDark }]}>Hello,</Text>
        <View style={[phoneStyles.monthlyCard, { backgroundColor: colors.tealMid }]}>
          <Text style={phoneStyles.monthlyLabel}>Monthly Spend</Text>
          <Text style={phoneStyles.monthlyAmount}>$42</Text>
        </View>
        <View style={[phoneStyles.subRow, { backgroundColor: colors.card }]}>
          <ServiceLogo name="Netflix" size={36} />
          <Text style={[phoneStyles.subName, { color: colors.textDark }]}>Netflix</Text>
        </View>
        <View style={[phoneStyles.subRow, { backgroundColor: colors.card }]}>
          <ServiceLogo name="Spotify" size={36} />
          <Text style={[phoneStyles.subName, { color: colors.textDark }]}>Spotify</Text>
        </View>
      </View>
    </View>
  );
}

export default function LandingScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const { isTablet, isDesktopWeb } = useResponsiveLayout();
  const pageContentStyle = usePageContentStyle({
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  });
  const backgroundColor = useScreenBackground('landing');

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor },
    scroll: pageContentStyle,
    nav: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: spacing.lg,
      marginTop: spacing.lg,
      marginBottom: spacing.xxxl,
    },
    brandBlock: { flexShrink: 1 },
    brandTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: 24,
      color: colors.tealDark,
      marginBottom: 2,
      letterSpacing: -0.3,
    },
    brandSubtitle: {
      fontFamily: 'Inter-Regular',
      fontSize: 13,
      color: colors.textMuted,
    },
    navActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      flexWrap: 'wrap',
    },
    hero: {
      marginBottom: spacing.xxxl,
      maxWidth: isDesktopWeb ? 500 : undefined,
    },
    heroTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: isDesktopWeb ? 36 : 32,
      color: colors.tealDark,
      marginBottom: spacing.lg,
      letterSpacing: -0.5,
      lineHeight: isDesktopWeb ? 44 : 40,
    },
    heroDescription: {
      fontFamily: 'Inter-Regular',
      fontSize: 17,
      lineHeight: 26,
      color: colors.textSecondary,
      letterSpacing: 0.2,
    },
    featuresSection: {
      marginBottom: spacing.xxxl,
    },
    featuresRow: {
      flexDirection: isDesktopWeb ? 'row' : isTablet ? 'row' : 'column',
      alignItems: isDesktopWeb || isTablet ? 'flex-start' : 'stretch',
      gap: spacing.xxxl,
    },
    featuresList: {
      flex: isDesktopWeb || isTablet ? 1 : undefined,
      gap: spacing.lg,
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: spacing.sm,
    },
    featureText: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 16,
      color: colors.textDark,
      flex: 1,
      letterSpacing: 0.2,
    },
    previewWrap: {
      flex: isDesktopWeb || isTablet ? 1 : undefined,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cta: {
      alignItems: 'center',
      paddingTop: spacing.xl,
      paddingBottom: spacing.xl,
      gap: spacing.lg,
    },
    ctaTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: 28,
      color: colors.tealDark,
      textAlign: 'center',
      letterSpacing: -0.5,
      lineHeight: 36,
    },
    ctaActions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.md,
      flexWrap: 'wrap',
    },
    desktopLayout: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xxxl,
      marginTop: spacing.xxl,
    },
    desktopLeft: {
      flex: 1,
      maxWidth: 540,
    },
    desktopRight: {
      flex: 1,
      alignItems: 'center',
    },
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <PWAInstallBanner />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.nav}>
          <View style={styles.brandBlock}>
            <Text style={styles.brandTitle}>Zubtrah</Text>
            <Text style={styles.brandSubtitle}>Subscription Reminder</Text>
          </View>
          <View style={styles.navActions}>
            <NavButton label="Sign Up" variant="primary" colors={colors} onPress={() => router.push('/signup' as any)} />
            <NavButton label="Login" variant="outline" colors={colors} onPress={() => router.push('/login' as any)} />
          </View>
        </View>

        {isDesktopWeb ? (
          <View style={styles.desktopLayout}>
            <View style={styles.desktopLeft}>
              <Text style={styles.heroTitle}>What is Zubtrah?</Text>
              <Text style={styles.heroDescription}>
                Zubtrah helps users manage subscriptions, avoid forgotten renewals, and track
                monthly spending from one place.
              </Text>
              <View style={{ height: spacing.xl }} />
              <View style={styles.featuresList}>
                {FEATURES.map((feature) => (
                  <View key={feature} style={styles.featureItem}>
                    <Check size={20} color={colors.tealDark} strokeWidth={2.5} />
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>
              <View style={{ height: spacing.xxl }} />
              <View style={styles.ctaActions}>
                <NavButton label="Sign Up" variant="primary" colors={colors} onPress={() => router.push('/signup' as any)} />
                <NavButton label="Login" variant="outline" colors={colors} onPress={() => router.push('/login' as any)} />
              </View>
            </View>
            <View style={styles.desktopRight}>
              <PhoneMockup colors={colors} />
            </View>
          </View>
        ) : (
          <>
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>What is Zubtrah?</Text>
              <Text style={styles.heroDescription}>
                Zubtrah helps users manage subscriptions, avoid forgotten renewals, and track
                monthly spending from one place.
              </Text>
            </View>

            <View style={styles.featuresSection}>
              <View style={styles.featuresRow}>
                <View style={styles.featuresList}>
                  {FEATURES.map((feature) => (
                    <View key={feature} style={styles.featureItem}>
                      <Check size={22} color={colors.tealDark} strokeWidth={2.5} />
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>
                {isTablet ? (
                  <View style={styles.previewWrap}>
                    <PhoneMockup colors={colors} />
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.cta}>
              <Text style={styles.ctaTitle}>Early Free Access</Text>
              <View style={styles.ctaActions}>
                <NavButton label="Sign Up" variant="primary" colors={colors} onPress={() => router.push('/signup' as any)} />
                <NavButton label="Login" variant="outline" colors={colors} onPress={() => router.push('/login' as any)} />
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const navButtonStyles = StyleSheet.create({
  button: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md + 2,
    borderRadius: radius.pill,
    minWidth: 110,
    alignItems: 'center',
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    letterSpacing: 0.3,
  },
});

const phoneStyles = StyleSheet.create({
  frame: {
    width: 220,
    borderRadius: 28,
    borderWidth: 3,
    padding: spacing.sm,
    alignItems: 'center',
  },
  notch: {
    width: 56,
    height: 5,
    borderRadius: 3,
    marginBottom: spacing.sm,
  },
  screen: {
    width: '100%',
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  greeting: {
    fontFamily: 'Inter-Bold',
    fontSize: 18,
  },
  monthlyCard: {
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  monthlyLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    color: '#FFFFFF',
    marginBottom: spacing.xs,
  },
  monthlyAmount: {
    fontFamily: 'Inter-Bold',
    fontSize: 28,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.md,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  subName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
});