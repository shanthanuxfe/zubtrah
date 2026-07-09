import { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import { useSettings, useThemeColors, useScreenBackground } from '@/hooks/useSettings';
import { spacing, radius } from '@/lib/theme';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { update, login } = useSettings();
  const backgroundColor = useScreenBackground('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const { error } = await login(email.trim().toLowerCase(), password);

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          Alert.alert('Login Failed', 'Invalid email or password. Please try again.');
        } else if (error.message.includes('Email not confirmed')) {
          Alert.alert('Login Failed', 'Please verify your email before logging in.');
        } else {
          Alert.alert('Login Failed', error.message || 'An error occurred during login.');
        }
        return;
      }

      // Store user info in settings
      update({
        userEmail: email.trim(),
        userName: email.trim().split('@')[0],
        userPhoto: null,
      });
      
      // Navigate to dashboard
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Error', 'Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor,
    },
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.xxl,
    },
    card: {
      width: '100%',
      maxWidth: 420,
      backgroundColor: colors.card,
      borderRadius: radius.xl,
      paddingHorizontal: spacing.xxl,
      paddingVertical: spacing.xxxl,
      shadowColor: colors.tealDark,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 24,
      elevation: 10,
    },
    header: {
      alignItems: 'center',
      marginBottom: spacing.xl,
    },
    logo: {
      fontFamily: 'Inter-Bold',
      fontSize: 26,
      color: colors.tealDark,
      marginBottom: spacing.lg,
      letterSpacing: -0.5,
    },
    title: {
      fontFamily: 'Inter-Bold',
      fontSize: 28,
      color: colors.tealDark,
      marginBottom: spacing.sm,
      letterSpacing: -0.5,
      lineHeight: 36,
    },
    subtitle: {
      fontFamily: 'Inter-Regular',
      fontSize: 15,
      color: colors.textSecondary,
      letterSpacing: 0.2,
    },
    backButton: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    inputContainer: {
      marginBottom: spacing.md,
    },
    label: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 13,
      color: colors.tealDark,
      marginBottom: spacing.sm,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },
     input: {
       backgroundColor: colors.inputBg,
       borderRadius: radius.lg,
       paddingHorizontal: spacing.lg,
       paddingVertical: 14,
       fontFamily: 'Inter-Regular',
       fontSize: 16,
       color: colors.textDark,
       borderWidth: 1,
       borderColor: errors.email || errors.password ? colors.errorRed : colors.border,
     },
     passwordInput: {
       backgroundColor: colors.inputBg,
       borderRadius: radius.lg,
       paddingHorizontal: spacing.lg,
       paddingVertical: 14,
       fontFamily: 'Inter-Regular',
       fontSize: 16,
       color: colors.textDark,
       borderWidth: 1,
       borderColor: errors.password ? colors.errorRed : colors.border,
       paddingRight: 48,
     },
     passwordToggle: {
       position: 'absolute',
       right: spacing.lg,
       top: 0,
       bottom: 0,
       justifyContent: 'center',
       alignItems: 'center',
       paddingHorizontal: 4,
     },
    errorText: {
      fontFamily: 'Inter-Regular',
      fontSize: 13,
      color: colors.errorRed,
      marginTop: spacing.xs,
      letterSpacing: 0.2,
    },
    loginButton: {
      backgroundColor: colors.tealDark,
      borderRadius: radius.lg,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: spacing.sm,
      opacity: loading ? 0.6 : 1,
      shadowColor: colors.tealDark,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 10,
      elevation: 5,
    },
    loginButtonText: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 16,
      color: '#FFFFFF',
      letterSpacing: 0.3,
    },
    signupLink: {
      marginTop: spacing.md,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.xs,
    },
    signupText: {
      fontFamily: 'Inter-Regular',
      fontSize: 14,
      color: colors.textSecondary,
    },
    signupLinkText: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 14,
      color: colors.tealDark,
    },
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Pressable 
            style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.7 }]} 
            onPress={() => router.push('/landing' as any)}>
            <ArrowLeft size={22} color={colors.tealDark} strokeWidth={2.5} />
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.logo}>Zubtrah</Text>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to continue</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="your@email.com"
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <View>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor={colors.textMuted}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setErrors((prev) => ({ ...prev, password: undefined }));
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!loading}
              />
              <Pressable
                style={styles.passwordToggle}
                onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <EyeOff size={20} color={colors.textMuted} />
                ) : (
                  <Eye size={20} color={colors.textMuted} />
                )}
              </Pressable>
            </View>
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>

          <Pressable
            style={({ pressed }) => [styles.loginButton, pressed && { opacity: 0.85 }]}
            onPress={handleLogin}
            disabled={loading}>
            <Text style={styles.loginButtonText}>
              {loading ? 'Signing In...' : 'Sign In'}
            </Text>
          </Pressable>

          <View style={styles.signupLink}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <Pressable onPress={() => router.push('/signup' as any)} disabled={loading}>
              <Text style={styles.signupLinkText}>Sign Up</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}