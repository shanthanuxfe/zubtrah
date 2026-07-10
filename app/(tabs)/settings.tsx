import { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, ChevronDown } from 'lucide-react-native';
import { useSettings, useThemeColors, useScreenBackground } from '@/hooks/useSettings';
import { usePageContentStyle, useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { PickerModal } from '@/components/PickerModal';
import { spacing, radius } from '@/lib/theme';

const REMINDER_OPTIONS = [
  { label: 'Same Day', value: 0 },
  { label: '1 Day before', value: 1 },
  { label: '3 Days before', value: 3 },
  { label: '7 Days before', value: 7 },
  { label: '14 Days before', value: 14 },
  { label: '30 Days before', value: 30 },
  { label: '60 Days before', value: 60 },
];

const CURRENCY_OPTIONS = [
  { label: 'USD $', value: 'USD $' },
  { label: 'EUR €', value: 'EUR €' },
  { label: 'GBP £', value: 'GBP £' },
  { label: 'INR ₹', value: 'INR ₹' },
  { label: 'JPY ¥', value: 'JPY ¥' },
  { label: 'CNY ¥', value: 'CNY ¥' },
  { label: 'RUB ₽', value: 'RUB ₽' },
  { label: 'BRL R$', value: 'BRL R$' },
  { label: 'AUD $', value: 'AUD $' },
  { label: 'CAD $', value: 'CAD $' },
  { label: 'SGD $', value: 'SGD $' },
  { label: 'AED د.إ', value: 'AED د.إ' },
  { label: 'CHF Fr', value: 'CHF Fr' },
  { label: 'SEK kr', value: 'SEK kr' },
  { label: 'NOK kr', value: 'NOK kr' },
  { label: 'DKK kr', value: 'DKK kr' },
  { label: 'MXN $', value: 'MXN $' },
  { label: 'ZAR R', value: 'ZAR R' },
  { label: 'KRW ₩', value: 'KRW ₩' },
  { label: 'TRY ₺', value: 'TRY ₺' },
];

// Picker trigger button
function PickerTrigger({ 
  label, 
  colors, 
  onPress 
}: { 
  label: string; 
  colors: ReturnType<typeof useThemeColors>;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed, hovered }) => [
        styles.trigger,
        { backgroundColor: colors.dropdownBg, borderColor: colors.border },
        (pressed || hovered) && { opacity: 0.8 },
      ]}>
      <Text style={[styles.triggerText, { color: colors.textDark }]} numberOfLines={1}>
        {label}
      </Text>
      <ChevronDown size={14} color={colors.textMuted} />
    </Pressable>
  );
}

// Toggle switch
function Toggle({
  value,
  onChange,
  showLabel = false,
  colors,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  showLabel?: boolean;
  colors: ReturnType<typeof useThemeColors>;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.toggleTrack,
        { backgroundColor: value ? colors.tealDark : '#C8C8C8' },
        pressed && { opacity: 0.8 },
      ]}
      onPress={() => onChange(!value)}>
      {showLabel && value && <Text style={styles.toggleLabel}>ON</Text>}
      <View style={[styles.toggleThumb, value ? styles.toggleThumbOn : styles.toggleThumbOff]} />
    </Pressable>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings, update, logout } = useSettings();
  const colors = useThemeColors();
  const { isDesktopWeb, showSidebar } = useResponsiveLayout();
  const pageContentStyle = usePageContentStyle({
    paddingHorizontal: spacing.xl,
    paddingBottom: showSidebar ? 48 : 100,
  });
  const backgroundColor = useScreenBackground('settings');

  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [showReminderPicker, setShowReminderPicker] = useState(false);
  const [tempCurrency, setTempCurrency] = useState(settings.currency);
  const [tempReminder, setTempReminder] = useState(settings.reminderDays);

  const currentCurrencyLabel =
    CURRENCY_OPTIONS.find((o) => o.value === settings.currency)?.label ?? settings.currency;
  const currentReminderLabel =
    REMINDER_OPTIONS.find((o) => o.value === settings.reminderDays)?.label ??
    `${settings.reminderDays} Days before`;

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor },
    scroll: pageContentStyle,
    header: {
      paddingHorizontal: isDesktopWeb ? 0 : spacing.xl,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.lg,
      alignItems: isDesktopWeb ? 'flex-start' : 'center',
    },
    title: {
      fontFamily: 'Inter-Bold',
      fontSize: 28,
      color: colors.tealDark,
      textAlign: isDesktopWeb ? 'left' : 'center',
      letterSpacing: -0.5,
      lineHeight: 36,
    },
    subtitle: {
      fontFamily: 'Inter-Regular',
      fontSize: 15,
      color: colors.tealMid,
      textAlign: isDesktopWeb ? 'left' : 'center',
      marginTop: 4,
      letterSpacing: 0.2,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.xxl,
      paddingVertical: spacing.lg,
      maxWidth: isDesktopWeb ? 520 : undefined,
      width: isDesktopWeb ? '100%' : undefined,
      alignSelf: isDesktopWeb ? 'center' : undefined,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 16,
    },
    rowLabel: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 15,
      color: colors.tealDark,
      letterSpacing: 0.2,
    },
    divider: {
      height: 1,
      backgroundColor: colors.divider,
    },
    themeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    linkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 16,
    },
    linkLabel: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 15,
      color: colors.tealDark,
      letterSpacing: 0.2,
    },
    logoutLabel: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 16,
      color: colors.errorRed,
      letterSpacing: 0.2,
    },
    webPressable: Platform.OS === 'web' ? { cursor: 'pointer' } : {},
  });

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <Text style={s.title}>Settings</Text>
          <Text style={s.subtitle}>Customize your preferences</Text>
        </View>

        <View style={s.card}>
          <View style={s.row}>
            <Text style={s.rowLabel}>Notifications</Text>
            <Toggle value={settings.notifications} onChange={(v) => update({ notifications: v })} showLabel colors={colors} />
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.rowLabel}>Reminder Days</Text>
            <PickerTrigger label={currentReminderLabel} colors={colors} onPress={() => setShowReminderPicker(true)} />
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.rowLabel}>Currency</Text>
            <PickerTrigger label={currentCurrencyLabel} colors={colors} onPress={() => setShowCurrencyPicker(true)} />
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.rowLabel}>Theme</Text>
            <View style={s.themeRow}>
              <Text style={styles.sunEmoji}>&#9728;&#65039;</Text>
              <Toggle value={settings.darkMode} onChange={(v) => update({ darkMode: v })} colors={colors} />
              <Text style={styles.moonEmoji}>&#127769;</Text>
            </View>
          </View>
        </View>

        <View style={[s.card, { marginTop: spacing.xl }]}>
          <Pressable
            style={({ pressed }) => [s.linkRow, s.webPressable, pressed && { opacity: 0.6 }]}
            onPress={() => Alert.alert('About App', 'Subscription Reminder v1.0')}>
            <Text style={s.linkLabel}>About App</Text>
            <ChevronRight size={18} color={colors.textMuted} />
          </Pressable>
          <View style={s.divider} />
          <Pressable
            style={({ pressed }) => [s.linkRow, s.webPressable, pressed && { opacity: 0.6 }]}
            onPress={() => {
              const email = 'shanthanumr@gmail.com';
              const subject = encodeURIComponent('Support Request - Zubtrah App');
              const body = encodeURIComponent('Hello,\n\nI need help with:\n\n');
              Linking.openURL(`mailto:${email}?subject=${subject}&body=${body}`);
            }}>
            <Text style={s.linkLabel}>Get Help</Text>
            <ChevronRight size={18} color={colors.textMuted} />
          </Pressable>
          <View style={s.divider} />
          <Pressable
            style={({ pressed }) => [
              s.linkRow,
              s.webPressable,
              pressed && { opacity: 0.6 },
            ]}
            onPress={async () => {
              Alert.alert(
                'Logout',
                'Are you sure you want to sign out?',
                [
                  {
                    text: 'Cancel',
                    style: 'cancel',
                  },
                                   {
                                     text: 'Sign Out',
                                     style: 'destructive',
                                     onPress: async () => {
                                       await logout();
                                       router.replace('/login');
                                     },
                                   },
                ]
              );
            }}>
            <Text style={s.logoutLabel}>Logout</Text>
            <ChevronRight size={18} color={colors.errorRed} />
          </Pressable>
        </View>
      </ScrollView>

      {/* Currency Picker Modal */}
      <PickerModal
        visible={showCurrencyPicker}
        title="Currency"
        columns={[
          {
            label: '',
            items: CURRENCY_OPTIONS,
            selectedValue: tempCurrency,
            onValueChange: (v) => setTempCurrency(String(v)),
            width: 200,
          },
        ]}
        onDone={() => {
          update({ currency: tempCurrency });
          setShowCurrencyPicker(false);
        }}
        onCancel={() => setShowCurrencyPicker(false)}
      />

      {/* Reminder Days Picker Modal */}
      <PickerModal
        visible={showReminderPicker}
        title="Reminder Days"
        columns={[
          {
            label: '',
            items: REMINDER_OPTIONS,
            selectedValue: tempReminder,
            onValueChange: (v) => setTempReminder(Number(v)),
            width: 200,
          },
        ]}
        onDone={() => {
          update({ reminderDays: tempReminder });
          setShowReminderPicker(false);
        }}
        onCancel={() => setShowReminderPicker(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 120,
    borderWidth: 1,
  },
  triggerText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    flex: 1,
    letterSpacing: 0.2,
  },
  toggleTrack: {
    width: 52,
    height: 28,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  toggleLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 10,
    color: '#FFFFFF',
    marginLeft: 2,
    letterSpacing: 0.5,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 1,
  },
  toggleThumbOn: {
    marginLeft: 'auto',
  },
  toggleThumbOff: {
    marginLeft: 0,
  },
  sunEmoji: {
    fontSize: 18,
  },
  moonEmoji: {
    fontSize: 16,
  },
});