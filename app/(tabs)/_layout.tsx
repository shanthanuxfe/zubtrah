import { Tabs, useRouter } from 'expo-router';
import { Home, Bell, Settings, User } from 'lucide-react-native';
import { Platform, StyleSheet, TouchableOpacity, View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// DesktopSidebar import disabled for MVP - mobile-only layout
// import { DesktopSidebar } from '@/components/DesktopSidebar';
import { useThemeColors } from '@/hooks/useSettings';
// useResponsiveLayout import disabled for MVP - mobile-only layout
// import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
// radius import disabled for MVP - mobile-only layout
// import { radius } from '@/lib/theme';

function FabButton() {
  const router = useRouter();
  const colors = useThemeColors();
  return (
    <TouchableOpacity
      style={[styles.fab, { backgroundColor: colors.tealDark }]}
      onPress={() => router.push('/add-subscription')}
      activeOpacity={0.85}>
      <Text style={[styles.fabPlus, { color: '#FFFFFF' }]}>+</Text>
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  // showSidebar always false for MVP - mobile-only layout
  // const { showSidebar, isDesktopWeb } = useResponsiveLayout();
  
  // Reserve bottom space on mobile web for the hosting badge
  // so it can't overlap the tab icons. On native we just use the
  // safe-area inset; on iOS that's already correct, on Android it's usually 0.
  const isMobileWeb = Platform.OS === 'web';
  const hostingBadgeGap = isMobileWeb ? 36 : 0;
  const bottomInset = Math.max(insets.bottom, hostingBadgeGap);
  const tabBarHeight = 56 + bottomInset;

  return (
    // DesktopSidebar disabled for MVP - mobile-only layout
    // Original structure had shell/main wrapper for sidebar support
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.tealDark,
        tabBarInactiveTintColor: colors.tabIcon,
        tabBarStyle: [
          styles.tabBar,
          {
            height: tabBarHeight,
            paddingBottom: bottomInset,
            backgroundColor: colors.tabBar,
            borderTopColor: colors.tabBorder,
          },
        ],
        tabBarItemStyle: styles.tabItem,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Home size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="renewals"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Bell size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="__fab"
        options={{
          tabBarIcon: () => null,
          tabBarButton: () => (
            <View style={styles.fabWrap}>
              <FabButton />
            </View>
          ),
        }}
        listeners={{ tabPress: (e) => e.preventDefault() }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Settings size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, size }) => (
            <User size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 1,
    elevation: 0,
    shadowOpacity: 0,
    height: 56,
  },
  tabItem: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 6,
  },
  fabWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  fabPlus: {
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '300',
    marginTop: -2,
  },
});