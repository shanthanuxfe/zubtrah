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

export default function SignupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { update, signup } = useSettings();
  const backgroundColor = useScreenBackground('signup');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validate = () => {
    const newErrors: {
      name?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const { error } = await signup(email.trim().toLowerCase(), password, name.trim());

      if (error) {
        if (error.message.includes('already registered') || error.message.includes('already exists')) {
          Alert.alert('Signup Failed', 'An account with this email already exists. Please login instead.');
        } else if (error.message.includes('Password should be at least')) {
          Alert.alert('Signup Failed', 'Password is too weak. Please use a stronger password.');
        } else {
          Alert.alert('Signup Failed', error.message || 'An error occurred during signup.');
        }
        return;
      }

      // Store user info in settings
      update({
        userEmail: email.trim(),
        userName: name.trim(),
        userPhoto: null,
      });

      // Navigate to dashboard (email verification is disabled)
      Alert.alert(
        'Account Created!',
        'Your account has been created successfully. Welcome to Zubtrah!',
        [
          {
            text: 'Get Started',
            onPress: () => router.replace('/(tabs)'),
          },
        ]
      );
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
      paddingVertical: spacing.xxl,
      shadowColor: colors.tealDark,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.1,
      shadowRadius: 20,
      elevation: 8,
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
       borderColor:
         errors.name || errors.email || errors.password || errors.confirmPassword
           ? colors.errorRed
           : colors.border,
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
    signupButton: {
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
    signupButtonText: {
      fontFamily: 'Inter-SemiBold',
      fontSize: 16,
      color: '#FFFFFF',
      letterSpacing: 0.3,
    },
    loginLink: {
      marginTop: spacing.md,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.xs,
    },
    loginText: {
      fontFamily: 'Inter-Regular',
      fontSize: 14,
      color: colors.textSecondary,
    },
    loginLinkText: {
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
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Sign up to get started</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Your name"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={(text) => {
                setName(text);
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              autoCapitalize="words"
              editable={!loading}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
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
                placeholder="Create a password"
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

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm Password</Text>
            <View>
              <TextInput
                style={styles.passwordInput}
                placeholder="Confirm your password"
                placeholderTextColor={colors.textMuted}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                editable={!loading}
              />
              <Pressable
                style={styles.passwordToggle}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? (
                  <EyeOff size={20} color={colors.textMuted} />
                ) : (
                  <Eye size={20} color={colors.textMuted} />
                )}
              </Pressable>
            </View>
            {errors.confirmPassword && (
              <Text style={styles.errorText}>{errors.confirmPassword}</Text>
            )}
          </View>

          <Pressable
            style={({ pressed }) => [styles.signupButton, pressed && { opacity: 0.85 }]}
            onPress={handleSignup}
            disabled={loading}>
            <Text style={styles.signupButtonText}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </Text>
          </Pressable>

          <View style={styles.loginLink}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <Pressable onPress={() => router.push('/login' as any)} disabled={loading}>
              <Text style={styles.loginLinkText}>Login</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}