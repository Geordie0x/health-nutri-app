import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  useColorScheme,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { GlassButton, GlassCard } from '../../components/ui';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onGetStarted,
  onSignIn,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const textColor = isDark ? '#FFFFFF' : '#FFFFFF';
  const secondaryTextColor = isDark ? '#E5E5E7' : '#F2F2F7';

  const features = [
    {
      icon: 'nutrition' as const,
      title: 'Smart Nutrition Tracking',
      description: 'AI-powered meal logging with macro breakdown',
    },
    {
      icon: 'fitness' as const,
      title: 'Personalized Insights',
      description: 'Get tailored recommendations based on your goals',
    },
    {
      icon: 'analytics' as const,
      title: 'Progress Analytics',
      description: 'Beautiful charts and trends to track your journey',
    },
    {
      icon: 'heart' as const,
      title: 'Health Integration',
      description: 'Sync with Apple Health and other fitness apps',
    },
  ];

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
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Section */}
          <View style={styles.heroSection}>
            <View style={styles.logoContainer}>
              <BlurView
                intensity={20}
                tint={isDark ? 'dark' : 'light'}
                style={styles.logoBlur}
              >
                <Ionicons
                  name="leaf"
                  size={48}
                  color="#34C759"
                />
              </BlurView>
            </View>

            <Text style={[styles.title, { color: textColor }]}>
              NutriTrack
            </Text>
            <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
              Your intelligent nutrition companion for a healthier lifestyle
            </Text>
          </View>

          {/* Features Preview */}
          <View style={styles.featuresSection}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Everything you need to succeed
            </Text>

            <View style={styles.featuresGrid}>
              {features.map((feature, index) => (
                <GlassCard
                  key={index}
                  variant="minimal"
                  padding="md"
                  style={styles.featureCard}
                >
                  <View style={styles.featureContent}>
                    <View style={styles.featureIcon}>
                      <Ionicons
                        name={feature.icon}
                        size={24}
                        color="#34C759"
                      />
                    </View>
                    <View style={styles.featureText}>
                      <Text style={[styles.featureTitle, { color: textColor }]}>
                        {feature.title}
                      </Text>
                      <Text style={[styles.featureDescription, { color: secondaryTextColor }]}>
                        {feature.description}
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              ))}
            </View>
          </View>

          {/* App Preview */}
          <View style={styles.previewSection}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Beautifully designed
            </Text>

            <GlassCard
              variant="elevated"
              padding="lg"
              style={styles.previewCard}
            >
              <View style={styles.previewContent}>
                <View style={styles.previewHeader}>
                  <Ionicons name="phone-portrait" size={32} color="#007AFF" />
                  <Text style={[styles.previewTitle, { color: textColor }]}>
                    Glassmorphic Design
                  </Text>
                </View>
                <Text style={[styles.previewDescription, { color: secondaryTextColor }]}>
                  Experience a premium interface with smooth animations,
                  beautiful glassmorphic effects, and intuitive navigation
                  that makes tracking your nutrition a joy.
                </Text>

                <View style={styles.previewStats}>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: '#34C759' }]}>
                      100K+
                    </Text>
                    <Text style={[styles.statLabel, { color: secondaryTextColor }]}>
                      Foods tracked
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: '#007AFF' }]}>
                      50K+
                    </Text>
                    <Text style={[styles.statLabel, { color: secondaryTextColor }]}>
                      Happy users
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statNumber, { color: '#FF9500' }]}>
                      4.9
                    </Text>
                    <Text style={[styles.statLabel, { color: secondaryTextColor }]}>
                      App Store
                    </Text>
                  </View>
                </View>
              </View>
            </GlassCard>
          </View>

          {/* CTA Section */}
          <View style={styles.ctaSection}>
            <GlassButton
              title="Get Started"
              variant="primary"
              size="lg"
              onPress={onGetStarted}
              style={styles.primaryButton}
            />

            <View style={styles.signInContainer}>
              <Text style={[styles.signInText, { color: secondaryTextColor }]}>
                Already have an account?
              </Text>
              <GlassButton
                title="Sign In"
                variant="tertiary"
                size="md"
                onPress={onSignIn}
                style={styles.secondaryButton}
              />
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: secondaryTextColor }]}>
              By continuing, you agree to our Terms of Service and Privacy Policy
            </Text>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // Hero Section
  heroSection: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 40,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logoBlur: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    marginBottom: 12,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '400',
    lineHeight: 26,
    textAlign: 'center',
    paddingHorizontal: 20,
  },

  // Features Section
  featuresSection: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  featuresGrid: {
    gap: 16,
  },
  featureCard: {
    marginBottom: 4,
  },
  featureContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(52, 199, 89, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20,
  },

  // Preview Section
  previewSection: {
    marginBottom: 40,
  },
  previewCard: {
    alignItems: 'center',
  },
  previewContent: {
    alignItems: 'center',
  },
  previewHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  previewTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 8,
  },
  previewDescription: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 24,
  },
  previewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingTop: 16,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },

  // CTA Section
  ctaSection: {
    marginBottom: 32,
  },
  primaryButton: {
    marginBottom: 20,
  },
  signInContainer: {
    alignItems: 'center',
    gap: 12,
  },
  signInText: {
    fontSize: 16,
    fontWeight: '400',
  },
  secondaryButton: {
    minWidth: 120,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingTop: 20,
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    opacity: 0.8,
  },
});