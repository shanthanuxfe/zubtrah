import { useCallback, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Pressable,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ServiceLogo } from '@/components/ServiceLogo';
import {
  supabase,
  type Subscription,
  daysUntil,
  formatRenewalLabel,
} from '@/lib/supabase';
import { useSettings, useThemeColors, getCurrencySymbol, useScreenBackground } from '@/hooks/useSettings';
import { usePageContentStyle, usePageWrapperStyle, useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { spacing, radius, statusColors } from '@/lib/theme';

type Filter = 'all' | 'week' | 'month';

export default function RenewalsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings, subscriptions, setSubscriptions } = useSettings();
  const colors = useThemeColors();
  const { isDesktopWeb, showSidebar } = useResponsiveLayout();
  const pageWrapperStyle = usePageWrapperStyle();
  const pageContentStyle = usePageContentStyle({
    paddingHorizontal: spacing.xl,
    paddingBottom: showSidebar ? 48 : 100,
    gap: spacing.md,
  });
  const backgroundColor = useScreenBackground('renewals');

  const [filter, setFilter] = useState<Filter>('all');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    setRefreshing(silent);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setSubscriptions([]);
      setRefreshing(false);
      return;
    }
    const { data } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', session.user.id)
      .order('renewal_date', { ascending: true });
    setSubscriptions((data ?? []) as Subscription[]);
    setRefreshing(false);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = subscriptions.filter((s) => {
    const days = daysUntil(s.renewal_date);
    if (filter === 'week') return days >= 0 && days <= 7;
    if (filter === 'month') return days >= 0 && days <= 31;
    return true;
  });

  const sym = getCurrencySymbol(settings.currency);

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor },
    page: pageWrapperStyle,
    header: {
      paddingHorizontal: isDesktopWeb ? 0 : spacing.xl,
      paddingTop: spacing.xl,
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
      marginTop: 4,
      textAlign: isDesktopWeb ? 'left' : 'center',
      letterSpacing: 0.2,
    },
    content: {
      paddingHorizontal: isDesktopWeb ? 0 : spacing.xl,
    },
    filterContainer: {
      paddingHorizontal: isDesktopWeb ? 0 : spacing.xl,
      paddingBottom: spacing.xl,
    },
    filterRow: {
      flexDirection: 'row',
      gap: spacing.md,
      ...(isDesktopWeb ? { justifyContent: 'flex-start' } : { justifyContent: 'center' }),
    },
    filterTab: {
      paddingVertical: 8,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterTabActive: {
      backgroundColor: colors.tealDark,
      borderColor: colors.tealDark,
    },
    filterText: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 14,
      color: colors.tealDark,
      letterSpacing: 0.2,
    },
    filterTextActive: {
      color: '#FFFFFF',
    },
    list: isDesktopWeb
      ? { paddingBottom: showSidebar ? 48 : 100, gap: spacing.md }
      : pageContentStyle,
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.lg,
      gap: spacing.md,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    cardInfo: {
      flex: 1,
      gap: 4,
    },
    cardName: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 16,
      color: colors.textDark,
      letterSpacing: -0.2,
    },
    cardPrice: {
      fontFamily: 'Inter-Regular',
      fontSize: 14,
      color: colors.textSecondary,
      letterSpacing: 0.2,
    },
    daysBadge: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 13,
      letterSpacing: 0.2,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: radius.pill,
    },
    empty: {
      alignItems: 'center',
      paddingTop: 80,
      paddingHorizontal: spacing.xl,
    },
    emptyTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: 20,
      color: colors.tealDark,
      marginBottom: spacing.md,
      letterSpacing: -0.3,
    },
    emptyText: {
      fontFamily: 'Inter-Regular',
      fontSize: 15,
      color: colors.textMuted,
      letterSpacing: 0.2,
    },
    // Desktop-specific styles
    desktopContent: {
      maxWidth: 900,
      alignSelf: 'center',
      width: '100%',
    },
    desktopCard: {
      maxWidth: 800,
    },
  });

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <View style={s.page}>
        <View style={s.header}>
          <Text style={s.title}>Upcoming Renewals</Text>
          <Text style={s.subtitle}>Track all upcoming payments</Text>
        </View>

        <View style={[s.filterContainer, isDesktopWeb && s.desktopContent]}>
          <View style={s.filterRow}>
            {(['all', 'week', 'month'] as Filter[]).map((f) => (
              <Pressable
                key={f}
                style={({ pressed }) => [
                  s.filterTab,
                  filter === f && s.filterTabActive,
                  pressed && { opacity: 0.8 },
                ]}
                onPress={() => setFilter(f)}>
                <Text style={[s.filterText, filter === f && s.filterTextActive]}>
                  {f === 'all' ? 'All' : f === 'week' ? 'This week' : 'This Month'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          style={{ flex: 1 }}
          contentContainerStyle={s.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={s.emptyTitle}>No subscriptions yet</Text>
              <Text style={s.emptyText}>Tap the + button to add one</Text>
            </View>
          }
          renderItem={({ item }) => {
            const label = formatRenewalLabel(item.renewal_date);
            const days = daysUntil(item.renewal_date);
            // Status colors: overdue (red), 1-14 days (orange), 15+ days (green)
            const daysColor = days < 0 
              ? statusColors.overdue 
              : days <= 14 
                ? statusColors.warning 
                : statusColors.safe;
            const cycleLabel = item.billing_cycle === 'monthly' ? 'Month' : 'Year';
            return (
              <Pressable
                style={({ pressed }) => [
                  s.card,
                  isDesktopWeb && s.desktopCard,
                  pressed && { opacity: 0.85 }
                ]}
                onPress={() => router.push(`/add-subscription?id=${item.id}` as any)}>
                <ServiceLogo name={item.name} size={54} />
                <View style={s.cardInfo}>
                  <Text style={s.cardName}>{item.name}</Text>
                  <Text style={s.cardPrice}>
                    {sym}{Number(item.price)}/{cycleLabel}
                  </Text>
                </View>
                <View style={[s.daysBadge, { backgroundColor: daysColor + '20' }]}>
                  <Text style={[s.daysBadge, { color: daysColor, backgroundColor: 'transparent' }]}>
                    {label}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      </View>
    </View>
  );
}