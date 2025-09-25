import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  Alert,
  useColorScheme,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassBadge, GlassButton, GlassCard } from '../ui';

export const GlassBadgeExamples: React.FC = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const textColor = isDark ? '#FFFFFF' : '#000000';
  const secondaryTextColor = isDark ? '#A1A1AA' : '#6B7280';

  // State for dynamic examples
  const [notificationCount, setNotificationCount] = useState(3);
  const [achievements] = useState([
    { id: 1, label: '7 Day Streak', variant: 'success' as const, icon: 'flame' as const },
    { id: 2, label: 'Protein Goal', variant: 'protein' as const, icon: 'fitness' as const },
    { id: 3, label: 'Fiber Boost', variant: 'carbs' as const, icon: 'leaf' as const },
    { id: 4, label: 'Hydrated', variant: 'default' as const, icon: 'water' as const },
  ]);
  const [dietaryTags, setDietaryTags] = useState([
    { id: 1, label: 'Vegan', icon: 'leaf' as const, removable: true },
    { id: 2, label: 'Nut-Free', icon: 'ban' as const, removable: true },
    { id: 3, label: 'Gluten-Free', icon: 'shield-checkmark' as const, removable: true },
    { id: 4, label: 'Low Sodium', icon: 'water' as const, removable: true },
  ]);

  const removeDietaryTag = (id: number) => {
    setDietaryTags(prev => prev.filter(tag => tag.id !== id));
  };

  const addNotification = () => {
    setNotificationCount(prev => prev + 1);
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
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.title, { color: textColor }]}>
            GlassBadge Showcase
          </Text>
          <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
            iOS-style glass badges with macro tracking variants
          </Text>

          {/* Macro Variants Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Macro Tracking Badges
            </Text>

            <View style={styles.badgeGrid}>
              <GlassBadge
                label="45g Protein"
                variant="protein"
                size="md"
                icon="fitness"
              />
              <GlassBadge
                label="128g Carbs"
                variant="carbs"
                size="md"
                icon="leaf"
              />
              <GlassBadge
                label="32g Fats"
                variant="fats"
                size="md"
                icon="water"
              />
              <GlassBadge
                label="1,847 cal"
                variant="default"
                size="md"
                icon="flame"
              />
            </View>
          </View>

          {/* Size Variants Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Size Variants
            </Text>

            <View style={styles.sizeDemo}>
              <View style={styles.sizeRow}>
                <GlassBadge
                  label="Small"
                  variant="success"
                  size="sm"
                  icon="checkmark"
                />
                <Text style={[styles.sizeLabel, { color: secondaryTextColor }]}>
                  Small (20px)
                </Text>
              </View>

              <View style={styles.sizeRow}>
                <GlassBadge
                  label="Medium"
                  variant="warning"
                  size="md"
                  icon="star"
                />
                <Text style={[styles.sizeLabel, { color: secondaryTextColor }]}>
                  Medium (24px)
                </Text>
              </View>

              <View style={styles.sizeRow}>
                <GlassBadge
                  label="Large"
                  variant="error"
                  size="lg"
                  icon="heart"
                />
                <Text style={[styles.sizeLabel, { color: secondaryTextColor }]}>
                  Large (28px)
                </Text>
              </View>
            </View>
          </View>

          {/* Feature Showcase Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Interactive Features
            </Text>

            <View style={styles.featureGrid}>
              {/* Pulsing Live Indicator */}
              <View style={styles.featureItem}>
                <Text style={[styles.featureLabel, { color: textColor }]}>
                  Live Status
                </Text>
                <GlassBadge
                  label="Recording"
                  variant="error"
                  size="md"
                  showDot={true}
                  pulsing={true}
                  icon="radio"
                />
              </View>

              {/* Count Badge */}
              <View style={styles.featureItem}>
                <Text style={[styles.featureLabel, { color: textColor }]}>
                  Notifications
                </Text>
                <GlassBadge
                  label="Messages"
                  variant="default"
                  size="md"
                  count={notificationCount}
                  icon="mail"
                  onPress={addNotification}
                />
              </View>

              {/* Removable Badge */}
              <View style={styles.featureItem}>
                <Text style={[styles.featureLabel, { color: textColor }]}>
                  Removable
                </Text>
                <GlassBadge
                  label="Temp Goal"
                  variant="warning"
                  size="md"
                  removable={true}
                  onRemove={() => Alert.alert('Removed!', 'Badge was removed')}
                />
              </View>

              {/* Clickable Badge */}
              <View style={styles.featureItem}>
                <Text style={[styles.featureLabel, { color: textColor }]}>
                  Clickable
                </Text>
                <GlassBadge
                  label="View Stats"
                  variant="success"
                  size="md"
                  icon="analytics"
                  onPress={() => Alert.alert('Stats', 'Opening statistics...')}
                />
              </View>
            </View>
          </View>

          {/* Achievement Badges */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Achievement Badges
            </Text>

            <GlassCard variant="default" padding="md" style={styles.achievementCard}>
              <GlassCard.Header>
                <Text style={[styles.cardTitle, { color: textColor }]}>
                  Recent Achievements
                </Text>
              </GlassCard.Header>

              <GlassCard.Body>
                <View style={styles.achievementGrid}>
                  {achievements.map((achievement) => (
                    <GlassBadge
                      key={achievement.id}
                      label={achievement.label}
                      variant={achievement.variant}
                      size="md"
                      icon={achievement.icon}
                      onPress={() =>
                        Alert.alert('Achievement', `You earned: ${achievement.label}`)
                      }
                      style={styles.achievementBadge}
                    />
                  ))}
                </View>
              </GlassCard.Body>
            </GlassCard>
          </View>

          {/* Dietary Tags Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Dietary Preferences
            </Text>

            <GlassCard variant="minimal" padding="md" style={styles.dietaryCard}>
              <GlassCard.Header separator>
                <View style={styles.dietaryHeader}>
                  <Text style={[styles.cardTitle, { color: textColor }]}>
                    Your Dietary Tags
                  </Text>
                  <Text style={[styles.dietarySubtitle, { color: secondaryTextColor }]}>
                    Tap × to remove
                  </Text>
                </View>
              </GlassCard.Header>

              <GlassCard.Body>
                <View style={styles.dietaryTagsContainer}>
                  {dietaryTags.length > 0 ? (
                    dietaryTags.map((tag) => (
                      <GlassBadge
                        key={tag.id}
                        label={tag.label}
                        variant="default"
                        size="md"
                        icon={tag.icon}
                        removable={tag.removable}
                        onRemove={() => removeDietaryTag(tag.id)}
                        style={styles.dietaryTag}
                      />
                    ))
                  ) : (
                    <Text style={[styles.emptyText, { color: secondaryTextColor }]}>
                      No dietary preferences set
                    </Text>
                  )}
                </View>
              </GlassCard.Body>

              {dietaryTags.length === 0 && (
                <GlassCard.Footer>
                  <GlassButton
                    title="Add Preferences"
                    variant="primary"
                    size="sm"
                    onPress={() =>
                      Alert.alert('Add Tags', 'This would open dietary preferences')
                    }
                  />
                </GlassCard.Footer>
              )}
            </GlassCard>
          </View>

          {/* Meal Card with Badges */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Meal Card Integration
            </Text>

            <GlassCard variant="interactive" padding="sm" style={styles.mealCard}>
              <GlassCard.Header>
                <View style={styles.mealHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.mealTitle, { color: textColor }]}>
                      Greek Chicken Bowl
                    </Text>
                    <Text style={[styles.mealSubtitle, { color: secondaryTextColor }]}>
                      Mediterranean inspired
                    </Text>
                  </View>
                  <View style={styles.mealBadges}>
                    <GlassBadge
                      label="High Protein"
                      variant="protein"
                      size="sm"
                    />
                  </View>
                </View>
              </GlassCard.Header>

              <GlassCard.Body>
                <View style={styles.macroTags}>
                  <GlassBadge
                    label="38g"
                    variant="protein"
                    size="sm"
                    icon="fitness"
                  />
                  <GlassBadge
                    label="42g"
                    variant="carbs"
                    size="sm"
                    icon="leaf"
                  />
                  <GlassBadge
                    label="18g"
                    variant="fats"
                    size="sm"
                    icon="water"
                  />
                  <GlassBadge
                    label="445 cal"
                    variant="default"
                    size="sm"
                    icon="flame"
                  />
                </View>
              </GlassCard.Body>

              <GlassCard.Footer separator>
                <View style={styles.mealFooter}>
                  <View style={styles.dietaryTags}>
                    <GlassBadge
                      label="Gluten-Free"
                      variant="success"
                      size="sm"
                      icon="shield-checkmark"
                    />
                    <GlassBadge
                      label="Dairy"
                      variant="warning"
                      size="sm"
                      icon="nutrition"
                    />
                  </View>
                  <GlassBadge
                    label="4.8 Rating"
                    variant="default"
                    size="sm"
                    icon="star"
                    showDot={true}
                  />
                </View>
              </GlassCard.Footer>
            </GlassCard>
          </View>

          {/* Status Indicators */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Status Indicators
            </Text>

            <View style={styles.statusGrid}>
              <GlassBadge
                label="Active Goal"
                variant="success"
                size="md"
                showDot={true}
                pulsing={true}
                icon="target"
              />
              <GlassBadge
                label="Syncing..."
                variant="warning"
                size="md"
                showDot={true}
                pulsing={true}
                icon="sync"
              />
              <GlassBadge
                label="Offline"
                variant="error"
                size="md"
                showDot={true}
                icon="wifi"
              />
              <GlassBadge
                label="Premium"
                variant="fats"
                size="md"
                icon="star"
                count={1}
              />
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
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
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
    marginBottom: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  // Badge Layouts
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  sizeDemo: {
    gap: 16,
  },
  sizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sizeLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  featureItem: {
    width: '48%',
    alignItems: 'center',
    gap: 8,
  },
  featureLabel: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },

  // Cards
  achievementCard: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  achievementBadge: {
    marginBottom: 8,
  },

  // Dietary Tags
  dietaryCard: {
    marginBottom: 16,
  },
  dietaryHeader: {
    gap: 4,
  },
  dietarySubtitle: {
    fontSize: 13,
  },
  dietaryTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    minHeight: 40,
    alignItems: 'flex-start',
  },
  dietaryTag: {
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    flex: 1,
    paddingTop: 12,
  },

  // Meal Card
  mealCard: {
    marginBottom: 16,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  mealTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  mealSubtitle: {
    fontSize: 13,
  },
  mealBadges: {
    alignItems: 'flex-end',
  },
  macroTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 8,
  },
  mealFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  dietaryTags: {
    flexDirection: 'row',
    gap: 6,
  },

  // Status Grid
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
});

export default GlassBadgeExamples;