import { useCallback, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  RefreshControl,
  TextInput,
  Modal,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pencil } from 'lucide-react-native';
import { supabase, type Subscription, monthlyEquivalent } from '@/lib/supabase';
import { useSettings, useThemeColors, getCurrencySymbol, useScreenBackground } from '@/hooks/useSettings';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { spacing, radius } from '@/lib/theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { settings, update, subscriptions, setSubscriptions } = useSettings();
  const colors = useThemeColors();
  const backgroundColor = useScreenBackground('profile');

  const [refreshing, setRefreshing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [draftName, setDraftName] = useState(settings.userName);
  const [draftEmail, setDraftEmail] = useState(settings.userEmail);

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
      .eq('user_id', session.user.id);
    setSubscriptions((data ?? []) as Subscription[]);
    setRefreshing(false);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const totalCount = subscriptions.length;
  const monthlySpend = subscriptions.reduce(
    (sum, s) => sum + monthlyEquivalent(Number(s.price), s.billing_cycle),
    0
  );
  const sym = getCurrencySymbol(settings.currency);

  const openEdit = () => {
    setDraftName(settings.userName);
    setDraftEmail(settings.userEmail);
    setShowEditModal(true);
  };

  const saveProfile = () => {
    if (!draftName.trim()) { Alert.alert('Name is required'); return; }
    update({ userName: draftName.trim() });
    setShowEditModal(false);
  };

  const handlePhotoOptions = () => {
    if (settings.userPhoto) {
      Alert.alert('Profile Photo', undefined, [
        { text: 'Change Photo', onPress: () => { setPhotoUrlInput(''); setShowPhotoModal(true); } },
        { text: 'Remove Photo', style: 'destructive', onPress: () => update({ userPhoto: null }) },
        { text: 'Cancel', style: 'cancel' },
      ], { cancelable: true });
      return;
    }
    setPhotoUrlInput('');
    setShowPhotoModal(true);
  };

  const savePhoto = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) { update({ userPhoto: null }); setShowPhotoModal(false); return; }
    update({ userPhoto: trimmed });
    setShowPhotoModal(false);
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor },
    scroll: { paddingHorizontal: spacing.xl, paddingBottom: 100 },
    header: {
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    headerTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: 28,
      color: colors.tealDark,
      letterSpacing: -0.5,
      lineHeight: 36,
    },
    content: {
      flex: 1,
    },
    profileSection: {
      alignItems: 'center',
      marginTop: spacing.xl,
      marginBottom: spacing.xl,
    },
    profileCard: {
      backgroundColor: colors.card,
      borderRadius: radius.xl,
      paddingVertical: spacing.xxl,
      paddingHorizontal: spacing.xxl,
      alignItems: 'center',
      gap: spacing.lg,
      width: '100%',
      maxWidth: 400,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    name: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 18,
      color: colors.tealDark,
      letterSpacing: -0.2,
    },
    email: {
      fontFamily: 'Inter-Regular',
      fontSize: 14,
      color: colors.textSecondary,
      letterSpacing: 0.2,
    },
    statsSection: {
      width: '100%',
      maxWidth: 400,
    },
    statsCard: {
      backgroundColor: colors.card,
      borderRadius: radius.xl,
      paddingHorizontal: spacing.xxl,
      paddingVertical: spacing.lg,
      width: '100%',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    statRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
    },
    statDivider: {
      height: 1,
      backgroundColor: colors.divider,
    },
    statLabel: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 15,
      color: colors.tealDark,
      letterSpacing: 0.2,
    },
    statValue: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 15,
      color: colors.tealDark,
      letterSpacing: 0.2,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalSheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      padding: spacing.xxl,
      paddingBottom: insets.bottom + spacing.xxl,
    },
    modalTitle: {
      fontFamily: 'Inter-Bold',
      fontSize: 22,
      color: colors.tealDark,
      textAlign: 'center',
      marginBottom: spacing.xxl,
      letterSpacing: -0.3,
    },
    modalField: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 14,
      color: colors.tealDark,
      marginBottom: spacing.sm,
      marginTop: spacing.lg,
      letterSpacing: 0.2,
    },
    modalInput: {
      backgroundColor: colors.inputBg,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.lg,
      paddingVertical: 14,
      fontFamily: 'Inter-Regular',
      fontSize: 16,
      color: colors.textDark,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modalInputReadOnly: {
      backgroundColor: colors.inputBg,
      opacity: 0.7,
    },
    modalActions: {
      flexDirection: 'row',
      gap: spacing.md,
      marginTop: spacing.xxl,
    },
    cancelBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      alignItems: 'center',
    },
    cancelText: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 15,
      color: colors.textSecondary,
      letterSpacing: 0.2,
    },
    saveBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: radius.md,
      backgroundColor: colors.tealDark,
      alignItems: 'center',
    },
    saveText: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 15,
      color: '#FFFFFF',
      letterSpacing: 0.3,
    },
    // Desktop-specific styles
    desktopContent: {
      maxWidth: 500,
      alignSelf: 'center',
      width: '100%',
    },
    photoWrap: {
      position: 'relative',
      marginBottom: 4,
    },
    editBadge: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: '#4FC3F7',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 3,
    },
    editNameBtn: {
      width: 26,
      height: 26,
      borderRadius: 8,
      backgroundColor: '#E8F8FF',
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

  // Add responsive layout hook
  const { isDesktopWeb } = useResponsiveLayout();

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}>
        <View style={s.header}>
          <Text style={s.headerTitle}>Profile</Text>
        </View>

        <View style={[s.profileSection, isDesktopWeb && s.desktopContent]}>
          <View style={s.profileCard}>
            <View style={s.photoWrap}>
              <ProfileAvatar
                photoUri={settings.userPhoto}
                name={settings.userName}
                size={90}
              />
              <Pressable 
                style={({ pressed }) => [s.editBadge, pressed && { opacity: 0.8 }]} 
                onPress={handlePhotoOptions}>
                <Pencil size={13} color="#FFFFFF" strokeWidth={2.5} />
              </Pressable>
            </View>

            <View style={s.nameRow}>
              <Text style={s.name}>{settings.userName}</Text>
              <Pressable 
                onPress={openEdit} 
                style={({ pressed }) => [s.editNameBtn, pressed && { opacity: 0.8 }]}>
                <Pencil size={14} color="#4FC3F7" strokeWidth={2} />
              </Pressable>
            </View>
            <Text style={s.email}>{settings.userEmail}</Text>
          </View>
        </View>

        <View style={[s.statsSection, isDesktopWeb && s.desktopContent]}>
          <View style={s.statsCard}>
            <View style={s.statRow}>
              <Text style={s.statLabel}>Total Subscription</Text>
              <Text style={s.statValue}>{totalCount}</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.statRow}>
              <Text style={s.statLabel}>Monthly Spend</Text>
              <Text style={s.statValue}>{sym}{Math.round(monthlySpend).toLocaleString()}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Edit name/email modal */}
      <Modal visible={showEditModal} transparent animationType="slide" onRequestClose={() => setShowEditModal(false)}>
        <Pressable style={s.modalOverlay} onPress={() => setShowEditModal(false)}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View style={s.modalSheet}>
              <Text style={s.modalTitle}>Edit Profile</Text>
              <Text style={s.modalField}>Name</Text>
              <TextInput
                style={s.modalInput}
                value={draftName}
                onChangeText={setDraftName}
                placeholder="Your name"
                placeholderTextColor={colors.textMuted}
                autoFocus
              />
              <Text style={s.modalField}>Email</Text>
              <TextInput
                style={[s.modalInput, s.modalInputReadOnly]}
                value={draftEmail}
                onChangeText={() => {}}
                placeholder="your@email.com"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={false}
              />
              <View style={s.modalActions}>
                <Pressable 
                  style={({ pressed }) => [s.cancelBtn, pressed && { opacity: 0.7 }]} 
                  onPress={() => setShowEditModal(false)}>
                  <Text style={s.cancelText}>Cancel</Text>
                </Pressable>
                <Pressable 
                  style={({ pressed }) => [s.saveBtn, pressed && { opacity: 0.85 }]} 
                  onPress={saveProfile}>
                  <Text style={s.saveText}>Save</Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Photo URL modal */}
      <Modal visible={showPhotoModal} transparent animationType="slide" onRequestClose={() => setShowPhotoModal(false)}>
        <Pressable style={s.modalOverlay} onPress={() => setShowPhotoModal(false)}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View style={s.modalSheet}>
              <Text style={s.modalTitle}>Profile Photo</Text>
              <Text style={s.modalField}>Image URL</Text>
              <TextInput
                style={s.modalInput}
                value={photoUrlInput}
                onChangeText={setPhotoUrlInput}
                placeholder="https://example.com/photo.jpg"
                placeholderTextColor={colors.textMuted}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
              />
              <View style={s.modalActions}>
                <Pressable 
                  style={({ pressed }) => [s.cancelBtn, pressed && { opacity: 0.7 }]} 
                  onPress={() => setShowPhotoModal(false)}>
                  <Text style={s.cancelText}>Cancel</Text>
                </Pressable>
                <Pressable 
                  style={({ pressed }) => [s.saveBtn, pressed && { opacity: 0.85 }]} 
                  onPress={savePhoto}>
                  <Text style={s.saveText}>Save</Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
