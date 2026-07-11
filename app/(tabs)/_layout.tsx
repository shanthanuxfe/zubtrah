import { Tabs, useRouter } from 'expo-router';
import { Home, Bell, Settings, User } from 'lucide-react-native';
import { Platform, StyleSheet, TouchableOpacity, View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DesktopSidebar } from '@/components/DesktopSidebar';
import { useThemeColors } from '@/hooks/useSettings';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { radius } from '@/lib/theme';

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
  const { showSidebar, isDesktop } = useResponsiveLayout();
  
  // Tab bar is only visible on mobile/tablet/web (not desktop with sidebar)
  const isMobileWeb = Platform.OS === 'web' && !isDesktop;
  const hostingBadgeGap = isMobileWeb ? 36 : 0;
  const bottomInset = Math.max(insets.bottom, hostingBadgeGap);
  const tabBarHeight = 56 + bottomInset;

  return (
    <>
      <DesktopSidebar />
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
              display: isDesktop ? 'none' : 'flex',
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
    </>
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