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
import { validateEmail } from '../../utils/validation';

interface ForgotPasswordScreenProps {
  onBackPress: () => void;
  onSignInPress: () => void;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({
  onBackPress,
  onSignInPress,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { resetPassword, loading } = useAuth();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  const textColor = isDark ? '#FFFFFF' : '#000000';
  const secondaryTextColor = isDark ? '#E5E5E7' : '#6B7280';

  const handleResetPassword = async () => {
    // Validate email
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }

    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    try {
      const result = await resetPassword(email);

      if (result.error) {
        Alert.alert('Reset Failed', result.error.message);
      } else {
        setEmailSent(true);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (emailError) {
      setEmailError('');
    }
  };

  const handleResendEmail = async () => {
    await handleResetPassword();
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
            Reset Password
          </Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {!emailSent ? (
            <>
              {/* Instructions Section */}
              <View style={styles.instructionsSection}>
                <View style={styles.iconContainer}>
                  <BlurView
                    intensity={20}
                    tint={isDark ? 'dark' : 'light'}
                    style={styles.iconBlur}
                  >
                    <Ionicons name="mail" size={32} color="#007AFF" />
                  </BlurView>
                </View>
                <Text style={[styles.instructionsTitle, { color: textColor }]}>
                  Forgot your password?
                </Text>
                <Text style={[styles.instructionsText, { color: secondaryTextColor }]}>
                  Enter your email address and we'll send you a link to reset your password.
                </Text>
              </View>

              {/* Form Card */}
              <GlassCard variant="elevated" padding="lg" style={styles.formCard}>
                <GlassCard.Body>
                  <View style={styles.form}>
                    <GlassInput
                      label="Email Address"
                      value={email}
                      onChangeText={handleEmailChange}
                      prefixIcon="mail"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      error={emailError}
                      containerStyle={styles.input}
                    />

                    <GlassButton
                      title="Send Reset Link"
                      variant="primary"
                      size="lg"
                      onPress={handleResetPassword}
                      loading={loading}
                      style={styles.resetButton}
                    />
                  </View>
                </GlassCard.Body>
              </GlassCard>
            </>
          ) : (
            <>
              {/* Success Section */}
              <View style={styles.successSection}>
                <View style={styles.iconContainer}>
                  <BlurView
                    intensity={20}
                    tint={isDark ? 'dark' : 'light'}
                    style={[styles.iconBlur, styles.successIconBlur]}
                  >
                    <Ionicons name="checkmark-circle" size={48} color="#34C759" />
                  </BlurView>
                </View>
                <Text style={[styles.successTitle, { color: textColor }]}>
                  Check your email
                </Text>
                <Text style={[styles.successText, { color: secondaryTextColor }]}>
                  We've sent a password reset link to:
                </Text>
                <Text style={[styles.emailText, { color: textColor }]}>
                  {email}
                </Text>
              </View>

              {/* Instructions Card */}
              <GlassCard variant="default" padding="lg" style={styles.instructionsCard}>
                <GlassCard.Header>
                  <Text style={[styles.cardTitle, { color: textColor }]}>
                    Next steps
                  </Text>
                </GlassCard.Header>

                <GlassCard.Body>
                  <View style={styles.stepsList}>
                    <View style={styles.step}>
                      <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>1</Text>
                      </View>
                      <Text style={[styles.stepText, { color: secondaryTextColor }]}>
                        Check your email inbox (and spam folder)
                      </Text>
                    </View>

                    <View style={styles.step}>
                      <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>2</Text>
                      </View>
                      <Text style={[styles.stepText, { color: secondaryTextColor }]}>
                        Click the "Reset Password" link in the email
                      </Text>
                    </View>

                    <View style={styles.step}>
                      <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>3</Text>
                      </View>
                      <Text style={[styles.stepText, { color: secondaryTextColor }]}>
                        Follow the instructions to create a new password
                      </Text>
                    </View>
                  </View>
                </GlassCard.Body>

                <GlassCard.Footer separator>
                  <GlassButton
                    title="Resend Email"
                    variant="secondary"
                    size="md"
                    onPress={handleResendEmail}
                    loading={loading}
                    style={styles.resendButton}
                  />
                </GlassCard.Footer>
              </GlassCard>

              {/* Troubleshooting */}
              <GlassCard variant="minimal" padding="md" style={styles.troubleshootingCard}>
                <View style={styles.troubleshootingContent}>
                  <Ionicons
                    name="help-circle"
                    size={20}
                    color="#FF9500"
                    style={styles.helpIcon}
                  />
                  <View style={styles.troubleshootingText}>
                    <Text style={[styles.troubleshootingTitle, { color: textColor }]}>
                      Didn't receive the email?
                    </Text>
                    <Text style={[styles.troubleshootingSubtitle, { color: secondaryTextColor }]}>
                      Check your spam folder or try resending the link
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </>
          )}

          {/* Back to Sign In */}
          <View style={styles.signInSection}>
            <Text style={[styles.signInText, { color: secondaryTextColor }]}>
              Remember your password?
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

  // Instructions Section
  instructionsSection: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 32,
  },
  iconContainer: {
    marginBottom: 20,
  },
  iconBlur: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  instructionsTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  instructionsText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },

  // Form
  formCard: {
    marginBottom: 24,
  },
  form: {
    gap: 16,
  },
  input: {
    marginBottom: 4,
  },
  resetButton: {
    marginTop: 8,
  },

  // Success Section
  successSection: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 32,
  },
  successIconBlur: {
    backgroundColor: 'rgba(52, 199, 89, 0.2)',
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  successText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  emailText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Instructions Card
  instructionsCard: {
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  stepsList: {
    gap: 16,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  resendButton: {
    alignSelf: 'center',
  },

  // Troubleshooting
  troubleshootingCard: {
    marginBottom: 24,
  },
  troubleshootingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helpIcon: {
    marginRight: 12,
  },
  troubleshootingText: {
    flex: 1,
  },
  troubleshootingTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  troubleshootingSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },

  // Sign In Link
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