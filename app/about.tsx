import { StyleSheet, View, Text, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useThemeColors, useScreenBackground } from '@/hooks/useSettings';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { spacing, radius } from '@/lib/theme';

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = useThemeColors();
  const backgroundColor = useScreenBackground('settings');

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xl,
      paddingBottom: spacing.lg,
      gap: spacing.md,
    },
    backButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: 24,
      color: colors.tealDark,
      letterSpacing: -0.3,
    },
    content: {
      flex: 1,
      paddingHorizontal: spacing.xl,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.xxl,
      paddingVertical: spacing.xxl,
      maxWidth: 520,
      width: '100%',
      alignSelf: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    appName: {
      fontFamily: 'Inter-Bold',
      fontSize: 28,
      color: colors.tealDark,
      textAlign: 'center',
      marginBottom: spacing.sm,
      letterSpacing: -0.5,
    },
    version: {
      fontFamily: 'Inter-Regular',
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: 'center',
      marginBottom: spacing.xl,
      letterSpacing: 0.2,
    },
    sectionTitle: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 16,
      color: colors.tealDark,
      marginBottom: spacing.md,
      letterSpacing: 0.2,
    },
    sectionText: {
      fontFamily: 'Inter-Regular',
      fontSize: 15,
      color: colors.textSecondary,
      lineHeight: 22,
      marginBottom: spacing.xl,
      letterSpacing: 0.2,
    },
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.7 }]}
          onPress={() => router.back()}>
          <ArrowLeft size={22} color={colors.tealDark} strokeWidth={2.5} />
        </Pressable>
        <Text style={styles.headerTitle}>About App</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.appName}>Zubtrah</Text>
          <Text style={styles.version}>Subscription Reminder v1.0</Text>

          <Text style={styles.sectionTitle}>What is Zubtrah?</Text>
          <Text style={styles.sectionText}>
            Zubtrah helps users manage subscriptions, avoid forgotten renewals, and track monthly spending from one place.
          </Text>

          <Text style={styles.sectionTitle}>Features</Text>
          <Text style={styles.sectionText}>
            • Track all your subscriptions in one place{'\n'}
            • Get renewal reminders before your subscriptions renew{'\n'}
            • Monitor your monthly spending across all services{'\n'}
            • Clean and organized dashboard for easy management
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}