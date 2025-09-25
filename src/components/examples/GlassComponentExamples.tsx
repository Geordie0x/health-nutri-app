import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassButton, GlassInput } from '../ui';

export const GlassComponentExamples: React.FC = () => {
  // Input states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bio, setBio] = useState('');
  const [username, setUsername] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Loading states
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert('Success!', 'Form submitted successfully');
    }, 2000);
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const passwordsMatch = password === confirmPassword && password.length > 0;

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2', '#f093fb']}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Glassmorphic UI Showcase</Text>
          <Text style={styles.subtitle}>
            Premium iOS-style components with glassmorphic design
          </Text>

          {/* Button Variants Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>GlassButton Variants</Text>

            <View style={styles.buttonRow}>
              <GlassButton
                title="Primary"
                variant="primary"
                size="md"
                onPress={() => Alert.alert('Primary pressed!')}
                style={styles.button}
              />
              <GlassButton
                title="Secondary"
                variant="secondary"
                size="md"
                onPress={() => Alert.alert('Secondary pressed!')}
                style={styles.button}
              />
            </View>

            <View style={styles.buttonRow}>
              <GlassButton
                title="Tertiary"
                variant="tertiary"
                size="md"
                onPress={() => Alert.alert('Tertiary pressed!')}
                style={styles.button}
              />
              <GlassButton
                title="Destructive"
                variant="destructive"
                size="md"
                onPress={() => Alert.alert('Destructive pressed!')}
                style={styles.button}
              />
            </View>
          </View>

          {/* Button Sizes Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Button Sizes</Text>

            <GlassButton
              title="Small Button"
              variant="primary"
              size="sm"
              onPress={() => Alert.alert('Small button pressed!')}
              style={styles.fullWidthButton}
            />

            <GlassButton
              title="Medium Button (iOS Standard)"
              variant="secondary"
              size="md"
              onPress={() => Alert.alert('Medium button pressed!')}
              style={styles.fullWidthButton}
            />

            <GlassButton
              title="Large Button"
              variant="tertiary"
              size="lg"
              onPress={() => Alert.alert('Large button pressed!')}
              style={styles.fullWidthButton}
            />
          </View>

          {/* Button States Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Button States</Text>

            <View style={styles.buttonRow}>
              <GlassButton
                title="Loading..."
                variant="primary"
                size="md"
                loading={isLoading}
                onPress={handleSubmit}
                style={styles.button}
              />
              <GlassButton
                title="Disabled"
                variant="secondary"
                size="md"
                disabled={true}
                onPress={() => {}}
                style={styles.button}
              />
            </View>
          </View>

          {/* Input Examples Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>GlassInput Examples</Text>

            <GlassInput
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              prefixIcon="mail"
              showClearButton={true}
              error={email.length > 0 && !validateEmail(email) ? 'Please enter a valid email address' : undefined}
              success={email.length > 0 && validateEmail(email)}
              containerStyle={styles.input}
            />

            <GlassInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={true}
              prefixIcon="lock-closed"
              showClearButton={true}
              containerStyle={styles.input}
            />

            <GlassInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={true}
              prefixIcon="lock-closed"
              showClearButton={true}
              error={
                confirmPassword.length > 0 && !passwordsMatch
                  ? 'Passwords do not match'
                  : undefined
              }
              success={passwordsMatch}
              containerStyle={styles.input}
            />

            <GlassInput
              label="Username"
              value={username}
              onChangeText={setUsername}
              prefixIcon="person"
              suffixIcon="checkmark-circle"
              showClearButton={true}
              maxLength={20}
              showCharacterCount={true}
              containerStyle={styles.input}
            />

            <GlassInput
              label="Phone Number"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
              prefixIcon="call"
              showClearButton={true}
              containerStyle={styles.input}
            />

            <GlassInput
              label="Bio"
              value={bio}
              onChangeText={setBio}
              multiline={true}
              numberOfLines={4}
              maxLength={150}
              showCharacterCount={true}
              showClearButton={true}
              containerStyle={[styles.input, { height: 100 }]}
              inputStyle={{ textAlignVertical: 'top', paddingTop: 20 }}
            />

            <GlassInput
              label="Disabled Input"
              value="This field is disabled"
              onChangeText={() => {}}
              disabled={true}
              prefixIcon="ban"
              containerStyle={styles.input}
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.section}>
            <GlassButton
              title={isLoading ? "Submitting..." : "Submit Form"}
              variant="primary"
              size="lg"
              loading={isLoading}
              onPress={handleSubmit}
              disabled={!validateEmail(email) || !passwordsMatch || password.length === 0}
              style={styles.fullWidthButton}
            />

            <GlassButton
              title="Reset Form"
              variant="tertiary"
              size="md"
              onPress={() => {
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                setBio('');
                setUsername('');
                setPhoneNumber('');
              }}
              style={styles.fullWidthButton}
            />
          </View>

          {/* Feature Highlights */}
          <View style={styles.featureSection}>
            <Text style={styles.sectionTitle}>Premium Features</Text>

            <View style={styles.featureGrid}>
              <View style={styles.featureCard}>
                <Text style={styles.featureTitle}>🌟 Glassmorphism</Text>
                <Text style={styles.featureText}>
                  Backdrop blur effects with translucent backgrounds
                </Text>
              </View>

              <View style={styles.featureCard}>
                <Text style={styles.featureTitle}>🎯 Haptic Feedback</Text>
                <Text style={styles.featureText}>
                  iOS-style tactile responses for premium feel
                </Text>
              </View>

              <View style={styles.featureCard}>
                <Text style={styles.featureTitle}>🎨 Spring Animations</Text>
                <Text style={styles.featureText}>
                  Smooth 60fps animations with spring physics
                </Text>
              </View>

              <View style={styles.featureCard}>
                <Text style={styles.featureTitle}>📱 iOS Standards</Text>
                <Text style={styles.featureText}>
                  44px touch targets and native design patterns
                </Text>
              </View>
            </View>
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
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  button: {
    flex: 1,
    marginHorizontal: 6,
  },
  fullWidthButton: {
    marginBottom: 12,
  },
  input: {
    marginBottom: 16,
  },
  featureSection: {
    marginTop: 20,
    marginBottom: 32,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 18,
  },
});

export default GlassComponentExamples;