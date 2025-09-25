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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { GlassButton, GlassInput, GlassCard } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { validateForm, getPasswordStrength } from '../../utils/validation';

interface SignUpScreenProps {
  onSignInPress: () => void;
  onBackPress: () => void;
}

export const SignUpScreen: React.FC<SignUpScreenProps> = ({
  onSignInPress,
  onBackPress,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { signUp, signInWithGoogle, signInWithApple, loading } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

  const handleSignUp = async () => {
    // Validate form
    const validation = validateForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    if (!termsAccepted) {
      Alert.alert('Terms Required', 'Please accept the Terms of Service to continue.');
      return;
    }

    try {
      const result = await signUp(formData.email, formData.password, {
        full_name: formData.fullName,
      });

      if (result.error) {
        Alert.alert('Sign Up Failed', result.error.message);
      } else {
        Alert.alert(
          'Check Your Email',
          'We\'ve sent you a confirmation link. Please check your email to verify your account.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      const result = await signInWithGoogle();
      if (result.error) {
        Alert.alert('Google Sign Up Failed', result.error.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Google sign up failed. Please try again.');
    }
  };

  const handleAppleSignUp = async () => {
    try {
      const result = await signInWithApple();
      if (result.error) {
        Alert.alert('Apple Sign Up Failed', result.error.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Apple sign up failed. Please try again.');
    }
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const getStrengthColor = (strength: string) => {
    switch (strength) {
      case 'weak': return '#FF3B30';
      case 'medium': return '#FF9500';
      case 'strong': return '#34C759';
      case 'very-strong': return '#007AFF';
      default: return '#8E8E93';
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
            Create Account
          </Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Main Form Card */}
          <GlassCard variant="elevated" padding="lg" style={styles.formCard}>
            <GlassCard.Header>
              <Text style={[styles.welcomeText, { color: textColor }]}>
                Join NutriTrack
              </Text>
              <Text style={[styles.descriptionText, { color: secondaryTextColor }]}>
                Create your account to start your health journey
              </Text>
            </GlassCard.Header>

            <GlassCard.Body>
              <View style={styles.form}>
                <GlassInput
                  label="Full Name"
                  value={formData.fullName}
                  onChangeText={(text) => updateField('fullName', text)}
                  prefixIcon="person"
                  autoCapitalize="words"
                  error={errors.fullName}
                  containerStyle={styles.input}
                />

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

                {/* Password Strength Indicator */}
                {formData.password.length > 0 && (
                  <View style={styles.passwordStrength}>
                    <View style={styles.strengthBar}>
                      <View
                        style={[
                          styles.strengthFill,
                          {
                            width: `${(passwordStrength.score / 6) * 100}%`,
                            backgroundColor: getStrengthColor(passwordStrength.strength),
                          },
                        ]}
                      />
                    </View>
                    <Text
                      style={[
                        styles.strengthText,
                        { color: getStrengthColor(passwordStrength.strength) },
                      ]}
                    >
                      {passwordStrength.strength.replace('-', ' ').toUpperCase()} PASSWORD
                    </Text>
                  </View>
                )}

                <GlassInput
                  label="Confirm Password"
                  value={formData.confirmPassword}
                  onChangeText={(text) => updateField('confirmPassword', text)}
                  prefixIcon="lock-closed"
                  secureTextEntry={!showConfirmPassword}
                  onSuffixPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  error={errors.confirmPassword}
                  success={formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword}
                  containerStyle={styles.input}
                />

                {/* Terms Checkbox */}
                <TouchableOpacity
                  onPress={() => setTermsAccepted(!termsAccepted)}
                  style={styles.termsContainer}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: termsAccepted
                          ? '#007AFF'
                          : 'rgba(255, 255, 255, 0.1)',
                        borderColor: termsAccepted
                          ? '#007AFF'
                          : 'rgba(255, 255, 255, 0.3)',
                      },
                    ]}
                  >
                    {termsAccepted && (
                      <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                    )}
                  </View>
                  <Text style={[styles.termsText, { color: secondaryTextColor }]}>
                    I agree to the{' '}
                    <Text style={[styles.termsLink, { color: '#007AFF' }]}>
                      Terms of Service
                    </Text>{' '}
                    and{' '}
                    <Text style={[styles.termsLink, { color: '#007AFF' }]}>
                      Privacy Policy
                    </Text>
                  </Text>
                </TouchableOpacity>

                <GlassButton
                  title="Create Account"
                  variant="primary"
                  size="lg"
                  onPress={handleSignUp}
                  loading={loading}
                  disabled={!termsAccepted}
                  style={styles.createButton}
                />
              </View>
            </GlassCard.Body>
          </GlassCard>

          {/* Social Sign Up */}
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
                onPress={handleGoogleSignUp}
                loading={loading}
                style={styles.socialButton}
              />

              <GlassButton
                title="Apple"
                variant="secondary"
                size="lg"
                icon="logo-apple"
                onPress={handleAppleSignUp}
                loading={loading}
                style={styles.socialButton}
              />
            </View>
          </View>

          {/* Sign In Link */}
          <View style={styles.signInSection}>
            <Text style={[styles.signInText, { color: secondaryTextColor }]}>
              Already have an account?
            </Text>
            <TouchableOpacity onPress={onSignInPress} activeOpacity={0.7}>
              <Text style={[styles.signInLink, { color: '#007AFF' }]}>
                Sign In
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 0,
  },
  formCard: {
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  form: {
    gap: 16,
  },
  input: {
    marginBottom: 4,
  },
  passwordStrength: {
    marginBottom: 8,
  },
  strengthBar: {
    height: 4,
    backgroundColor: 'rgba(142, 142, 147, 0.2)',
    borderRadius: 2,
    marginBottom: 4,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: 2,
  },
  strengthText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'right',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  termsLink: {
    fontWeight: '600',
  },
  createButton: {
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
  signInSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 20,
  },
  signInText: {
    fontSize: 16,
  },
  signInLink: {
    fontSize: 16,
    fontWeight: '600',
  },
});