import { useCallback, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  ScrollView,
  FlatList,
  Pressable,
  RefreshControl,
} from 'react-native';


import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search } from 'lucide-react-native';
import { ServiceLogo } from '@/components/ServiceLogo';
import {
  supabase,
  type Subscription,
  monthlyEquivalent,
  daysUntil,
  formatRenewalLabel,
  daysLeftColor,
} from '@/lib/supabase';
import { useSettings, useThemeColors, getCurrencySymbol, useNotificationSync, useScreenBackground } from '@/hooks/useSettings';
import { usePageContentStyle, useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { spacing, radius, statusColors, typography } from '@/lib/theme';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings, subscriptions, setSubscriptions } = useSettings();
  const colors = useThemeColors();
  const { isMobile, isDesktopWeb, isLaptop, showSidebar } = useResponsiveLayout();
  const pageContentStyle = usePageContentStyle({
    paddingHorizontal: spacing.xl,
    paddingBottom: showSidebar ? 48 : 100,
  });
  const backgroundColor = useScreenBackground('home');

  const [search, setSearch] = useState('');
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

  // Keep scheduled notifications in sync whenever the subscription list or
  // notification settings change
  useNotificationSync(subscriptions);

  const sym = getCurrencySymbol(settings.currency);

  const filtered = subscriptions.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  // Monthly total: monthly subs + yearly subs / 12
  const monthlyTotal = subscriptions.reduce(
    (sum, s) => sum + monthlyEquivalent(Number(s.price), s.billing_cycle),
    0
  );

  // Top 3 upcoming renewals — only future/today, sorted ascending
  const top3 = [...subscriptions]
    .filter((s) => daysUntil(s.renewal_date) >= 0)
    .sort((a, b) => daysUntil(a.renewal_date) - daysUntil(b.renewal_date))
    .slice(0, 3);

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor },
    scroll: pageContentStyle,
    headerSection: {
      marginBottom: spacing.xl,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.md,
    },
    headerTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: 24,
      color: colors.tealDark,
      letterSpacing: -0.5,
      lineHeight: 32,
    },
    headerSubtitle: {
      fontFamily: 'Inter-Regular',
      fontSize: 15,
      color: colors.tealMid,
      letterSpacing: 0.2,
    },
    headerTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    headerBottomRow: {
      marginTop: spacing.sm,
    },
    headerTextContainer: {
      flex: 1,
    },
    searchContainer: {
      marginBottom: spacing.xl,
    },
    searchInputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.lg,
      paddingVertical: 12,
      gap: spacing.md,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 3,
      elevation: 1,
    },
    searchInput: {
      flex: 1,
      fontFamily: 'Inter-Regular',
      fontSize: 15,
      color: colors.textDark,
    },
    summarySection: {
      marginBottom: spacing.xl,
    },
    summaryRow: {
      flexDirection: 'row',
      gap: spacing.lg,
      marginBottom: spacing.xl,
    },
    summaryCard: {
      backgroundColor: colors.tealMid,
      borderRadius: radius.lg,
      paddingVertical: spacing.xl,
      paddingHorizontal: spacing.xl,
      flex: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    summaryLabel: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 13,
      color: '#FFFFFF',
      marginBottom: spacing.sm,
      letterSpacing: 0.3,
    },
    summaryAmount: {
      fontFamily: 'Inter-Bold',
      fontSize: 32,
      color: '#FFFFFF',
      letterSpacing: -0.5,
    },
    renewalsCard: {
      backgroundColor: colors.tealLight,
      borderRadius: radius.lg,
      paddingVertical: spacing.xl,
      paddingHorizontal: spacing.xl,
      flex: 1,
      shadowColor: colors.tealDark,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
      elevation: 4,
    },
    renewalsTitle: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 16,
      color: '#FFFFFF',
      textAlign: 'center',
      marginBottom: spacing.lg,
      letterSpacing: 0.3,
    },
    renewalsItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      borderTopWidth: 1,
      borderTopColor: 'rgba(255,255,255,0.25)',
    },
    renewalsItemLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    renewalsItemName: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 14,
      color: '#FFFFFF',
      letterSpacing: 0.2,
    },
    renewalsItemDays: {
      fontFamily: 'Inter-Bold',
      fontSize: 13,
      letterSpacing: 0.2,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.xxxl,
      paddingHorizontal: spacing.xl,
    },
    emptyTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: 20,
      color: colors.tealDark,
      marginBottom: spacing.md,
      textAlign: 'center',
      letterSpacing: -0.3,
    },
    emptyText: {
      fontFamily: 'Inter-Regular',
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
      letterSpacing: 0.2,
    },
    cardsSection: {
      marginBottom: spacing.xl,
    },
    cardsList: {
      gap: spacing.md,
      paddingRight: spacing.lg,
      marginBottom: spacing.xl,
    },
    subCard: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: spacing.lg,
      width: 180,
      gap: spacing.sm,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    subCardGrid: {
      flexGrow: 1,
      flexBasis: '23%',
      minWidth: 180,
      maxWidth: 280,
    },
    cardsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.md,
      marginBottom: spacing.xl,
    },
    subCardName: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 15,
      color: colors.textDark,
      marginTop: 4,
      letterSpacing: 0.2,
    },
    subCardPrice: {
      fontFamily: 'Inter-Regular',
      fontSize: 14,
      color: colors.textSecondary,
      letterSpacing: 0.2,
    },
    subCardDays: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 13,
      letterSpacing: 0.2,
    },
    // Desktop-specific styles
    desktopHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.xl,
    },
    desktopTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: 28,
      color: colors.tealDark,
      letterSpacing: -0.5,
    },
    desktopSubtitle: {
      fontFamily: 'Inter-Regular',
      fontSize: 15,
      color: colors.textSecondary,
      marginTop: 4,
      letterSpacing: 0.2,
    },
    desktopSearchWrapper: {
      maxWidth: 480,
      marginBottom: spacing.xl,
    },
    desktopSummaryRow: {
      flexDirection: 'row',
      gap: spacing.lg,
      marginBottom: spacing.xl,
      maxWidth: 900,
    },
    desktopSummaryCard: {
      flex: 1,
      minWidth: 280,
    },
    desktopRenewalsCard: {
      flex: 1,
      minWidth: 280,
    },
    desktopCardsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.lg,
      maxWidth: 1000,
    },
    desktopSubCard: {
      minWidth: 220,
      maxWidth: 280,
    },
  });

  const renderSubCard = (item: Subscription) => {
    const days = daysUntil(item.renewal_date);
    const cycleLabel = item.billing_cycle === 'monthly' ? 'Month' : 'Year';
    // Status colors: overdue (red), 1-14 days (orange), 15+ days (green)
    const daysColor = days < 0 
      ? statusColors.overdue 
      : days <= 14 
        ? statusColors.warning 
        : statusColors.safe;
    return (
      <Pressable
        key={item.id}
        style={({ pressed }) => [
          styles.subCard,
          isDesktopWeb && isLaptop && styles.subCardGrid,
          pressed && { opacity: 0.85 },
        ]}
        onPress={() => router.push(`/add-subscription?id=${item.id}` as any)}>
        <ServiceLogo name={item.name} size={48} />
        <Text style={styles.subCardName}>{item.name}</Text>
        <Text style={styles.subCardPrice}>
          {sym}{Number(item.price)}/{cycleLabel}
        </Text>
        <Text style={[styles.subCardDays, { color: daysColor }]}>
          {days < 0
            ? 'Overdue'
            : days === 0
              ? 'Today'
              : days === 1
                ? '1 Day left'
                : `${days} Days left`}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
        contentContainerStyle={styles.scroll}>
        {isMobile ? (
          <View style={styles.headerSection}>
            <Text style={styles.headerTitle}>Zubtrah</Text>
            <Text style={styles.headerSubtitle}>Subscription Reminder</Text>
          </View>
        ) : (
          <View style={styles.desktopHeader}>
            <View>
              <Text style={styles.desktopTitle}>Subscription Reminder</Text>
              <Text style={styles.desktopSubtitle}>Welcome back, {settings.userName}</Text>
            </View>
          </View>
        )}
        
        <View style={[styles.searchContainer, isDesktopWeb && isLaptop && styles.desktopSearchWrapper]}>
          <View style={styles.searchInputWrapper}>
            <Search size={18} color={colors.tealDark} strokeWidth={2} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search subscriptions..."
              placeholderTextColor={colors.textMuted}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {isDesktopWeb && isLaptop ? (
          <View style={styles.desktopSummaryRow}>
            <View style={[styles.summaryCard, styles.desktopSummaryCard]}>
              <Text style={styles.summaryLabel}>Monthly Spend</Text>
              <Text style={styles.summaryAmount}>
                {sym}{Math.round(monthlyTotal).toLocaleString()}
              </Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.renewalsCard, styles.desktopRenewalsCard, pressed && { opacity: 0.9 }]}
              onPress={() => router.push('/(tabs)/renewals')}>
              <Text style={styles.renewalsTitle}>Upcoming Renewals</Text>
              {top3.length === 0 ? (
                <Text style={[styles.renewalsItemName, { paddingVertical: spacing.lg, textAlign: 'center', color: colors.textMuted }]}>
                  No upcoming renewals
                </Text>
              ) : (
                top3.map((item) => {
                  const label = formatRenewalLabel(item.renewal_date);
                  const labelColor = daysLeftColor(item.renewal_date);
                  return (
                    <View key={item.id} style={styles.renewalsItem}>
                      <View style={styles.renewalsItemLeft}>
                        <ServiceLogo name={item.name} size={28} />
                        <Text style={styles.renewalsItemName} numberOfLines={1}>{item.name}</Text>
                      </View>
                      <Text style={[styles.renewalsItemDays, { color: labelColor }]}>{label}</Text>
                    </View>
                  );
                })
              )}
            </Pressable>
          </View>
        ) : (
          <View style={styles.summarySection}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Monthly Spend</Text>
              <Text style={styles.summaryAmount}>
                {sym}{Math.round(monthlyTotal).toLocaleString()}
              </Text>
            </View>
          </View>
        )}

        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No subscriptions yet</Text>
            <Text style={styles.emptyText}>
              Tap the + button below to add your first subscription.
            </Text>
          </View>
        ) : (
          isDesktopWeb && isLaptop ? (
            <View style={styles.desktopCardsGrid}>
              {filtered.map((item) => renderSubCard(item))}
            </View>
          ) : (
            <FlatList
              data={filtered}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.cardsList}
              scrollEnabled
              renderItem={({ item }) => renderSubCard(item)}
            />
          )
        )}

        {!(isDesktopWeb && isLaptop) && (
          <Pressable
            style={({ pressed }) => [styles.renewalsCard, pressed && { opacity: 0.9 }]}
            onPress={() => router.push('/(tabs)/renewals')}>
            <Text style={styles.renewalsTitle}>Upcoming Renewals</Text>
            {top3.length === 0 ? (
              <Text style={[styles.renewalsItemName, { paddingVertical: spacing.lg, textAlign: 'center', color: colors.textMuted }]}>
                No upcoming renewals
              </Text>
            ) : (
              top3.map((item) => {
                const label = formatRenewalLabel(item.renewal_date);
                const labelColor = daysLeftColor(item.renewal_date);
                return (
                  <View key={item.id} style={styles.renewalsItem}>
                    <View style={styles.renewalsItemLeft}>
                      <ServiceLogo name={item.name} size={28} />
                      <Text style={styles.renewalsItemName} numberOfLines={1}>{item.name}</Text>
                    </View>
                    <Text style={[styles.renewalsItemDays, { color: labelColor }]}>{label}</Text>
                  </View>
                );
              })
            )}
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}