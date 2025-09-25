import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  useColorScheme,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { GlassButton, GlassInput, GlassCard } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail } from '../../utils/validation';

interface SignInScreenProps {
  onSignUpPress: () => void;
  onBackPress: () => void;
  onForgotPasswordPress: () => void;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({
  onSignUpPress,
  onBackPress,
  onForgotPasswordPress,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { signIn, signInWithGoogle, signInWithApple, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);

  const textColor = isDark ? '#FFFFFF' : '#000000';
  const secondaryTextColor = isDark ? '#E5E5E7' : '#6B7280';

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSignIn = async () => {
    const newErrors: Record<string, string> = {};

    // Validate email
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Validate password
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const result = await signIn(formData.email, formData.password);

      if (result.error) {
        // Handle specific error types
        if (result.error.message.includes('Invalid login credentials')) {
          Alert.alert(
            'Sign In Failed',
            'Invalid email or password. Please check your credentials and try again.'
          );
        } else if (result.error.message.includes('Email not confirmed')) {
          Alert.alert(
            'Email Not Verified',
            'Please check your email and click the verification link before signing in.'
          );
        } else if (result.error.message.includes('Too many requests')) {
          Alert.alert(
            'Too Many Attempts',
            'Too many sign in attempts. Please wait a few minutes before trying again.'
          );
        } else {
          Alert.alert('Sign In Failed', result.error.message);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithGoogle();
      if (result.error) {
        Alert.alert('Google Sign In Failed', result.error.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Google sign in failed. Please try again.');
    }
  };

  const handleAppleSignIn = async () => {
    try {
      const result = await signInWithApple();
      if (result.error) {
        Alert.alert('Apple Sign In Failed', result.error.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Apple sign in failed. Please try again.');
    }
  };

  return (
    <LinearGradient
      colors={
        isDark
          ? ['#1a1a2e', '#16213e', '#0f3460']
          : ['#667eea', '#764ba2', '#f093fb']
      }
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onBackPress}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <BlurView
              intensity={20}
              tint={isDark ? 'dark' : 'light'}
              style={styles.backButtonBlur}
            >
              <Ionicons name="chevron-back" size={24} color={textColor} />
            </BlurView>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: textColor }]}>
            Sign In
          </Text>
          <View style={{ width: 44 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoidingView}
        >
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Welcome Section */}
            <View style={styles.welcomeSection}>
              <View style={styles.logoContainer}>
                <BlurView
                  intensity={20}
                  tint={isDark ? 'dark' : 'light'}
                  style={styles.logoBlur}
                >
                  <Ionicons name="leaf" size={32} color="#34C759" />
                </BlurView>
              </View>
              <Text style={[styles.welcomeTitle, { color: textColor }]}>
                Welcome Back
              </Text>
              <Text style={[styles.welcomeSubtitle, { color: secondaryTextColor }]}>
                Sign in to continue your health journey
              </Text>
            </View>

            {/* Main Form Card */}
            <GlassCard variant="elevated" padding="lg" style={styles.formCard}>
              <GlassCard.Body>
                <View style={styles.form}>
                  <GlassInput
                    label="Email Address"
                    value={formData.email}
                    onChangeText={(text) => updateField('email', text)}
                    prefixIcon="mail"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    error={errors.email}
                    containerStyle={styles.input}
                  />

                  <GlassInput
                    label="Password"
                    value={formData.password}
                    onChangeText={(text) => updateField('password', text)}
                    prefixIcon="lock-closed"
                    secureTextEntry={!showPassword}
                    onSuffixPress={() => setShowPassword(!showPassword)}
                    error={errors.password}
                    containerStyle={styles.input}
                  />

                  {/* Forgot Password Link */}
                  <View style={styles.forgotPasswordContainer}>
                    <TouchableOpacity
                      onPress={onForgotPasswordPress}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.forgotPasswordText, { color: '#007AFF' }]}>
                        Forgot your password?
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <GlassButton
                    title="Sign In"
                    variant="primary"
                    size="lg"
                    onPress={handleSignIn}
                    loading={loading}
                    style={styles.signInButton}
                  />
                </View>
              </GlassCard.Body>
            </GlassCard>

            {/* Social Sign In */}
            <View style={styles.socialSection}>
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={[styles.dividerText, { color: secondaryTextColor }]}>
                  Or continue with
                </Text>
                <View style={styles.dividerLine} />
              </View>

              <View style={styles.socialButtons}>
                <GlassButton
                  title="Google"
                  variant="secondary"
                  size="lg"
                  icon="logo-google"
                  onPress={handleGoogleSignIn}
                  loading={loading}
                  style={styles.socialButton}
                />

                <GlassButton
                  title="Apple"
                  variant="secondary"
                  size="lg"
                  icon="logo-apple"
                  onPress={handleAppleSignIn}
                  loading={loading}
                  style={styles.socialButton}
                />
              </View>
            </View>

            {/* Sign Up Link */}
            <View style={styles.signUpSection}>
              <Text style={[styles.signUpText, { color: secondaryTextColor }]}>
                Don't have an account?
              </Text>
              <TouchableOpacity onPress={onSignUpPress} activeOpacity={0.7}>
                <Text style={[styles.signUpLink, { color: '#007AFF' }]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            {/* Security Notice */}
            <GlassCard variant="minimal" padding="md" style={styles.securityCard}>
              <View style={styles.securityContent}>
                <Ionicons
                  name="shield-checkmark"
                  size={20}
                  color="#34C759"
                  style={styles.securityIcon}
                />
                <Text style={[styles.securityText, { color: secondaryTextColor }]}>
                  Your data is protected with end-to-end encryption
                </Text>
              </View>
            </GlassCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
  },
  backButtonBlur: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 0,
  },
  welcomeSection: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 32,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoBlur: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  formCard: {
    marginBottom: 24,
  },
  form: {
    gap: 16,
  },
  input: {
    marginBottom: 4,
  },
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: '600',
  },
  signInButton: {
    marginTop: 8,
  },
  socialSection: {
    marginBottom: 24,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 0.5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  dividerText: {
    fontSize: 14,
    marginHorizontal: 16,
    fontWeight: '500',
  },
  socialButtons: {
    gap: 12,
  },
  socialButton: {
    marginBottom: 4,
  },
  signUpSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  signUpText: {
    fontSize: 16,
  },
  signUpLink: {
    fontSize: 16,
    fontWeight: '600',
  },
  securityCard: {
    marginBottom: 20,
  },
  securityContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityIcon: {
    marginRight: 8,
  },
  securityText: {
    fontSize: 13,
    fontWeight: '500',
  },
});