import React from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, GlassButton } from '../ui';

export const GlassCardExamples: React.FC = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const textColor = isDark ? '#FFFFFF' : '#000000';
  const secondaryTextColor = isDark ? '#A1A1AA' : '#6B7280';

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
            GlassCard Showcase
          </Text>
          <Text style={[styles.subtitle, { color: secondaryTextColor }]}>
            Premium glassmorphic cards with compound components
          </Text>

          {/* Variants Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Card Variants
            </Text>

            <View style={styles.cardGrid}>
              {/* Default Variant */}
              <GlassCard variant="default" padding="md" style={styles.variantCard}>
                <Text style={[styles.cardTitle, { color: textColor }]}>Default</Text>
                <Text style={[styles.cardDescription, { color: secondaryTextColor }]}>
                  Standard glass effect with balanced opacity and blur
                </Text>
              </GlassCard>

              {/* Elevated Variant */}
              <GlassCard variant="elevated" padding="md" style={styles.variantCard}>
                <Text style={[styles.cardTitle, { color: textColor }]}>Elevated</Text>
                <Text style={[styles.cardDescription, { color: secondaryTextColor }]}>
                  Enhanced blur with stronger borders and shadow
                </Text>
              </GlassCard>

              {/* Interactive Variant */}
              <GlassCard
                variant="interactive"
                padding="md"
                style={styles.variantCard}
                onPress={() => Alert.alert('Interactive card pressed!')}
              >
                <Text style={[styles.cardTitle, { color: textColor }]}>Interactive</Text>
                <Text style={[styles.cardDescription, { color: secondaryTextColor }]}>
                  Pressable with smooth scale and brightness animations
                </Text>
              </GlassCard>

              {/* Minimal Variant */}
              <GlassCard variant="minimal" padding="md" style={styles.variantCard}>
                <Text style={[styles.cardTitle, { color: textColor }]}>Minimal</Text>
                <Text style={[styles.cardDescription, { color: secondaryTextColor }]}>
                  Subtle glass effect with more transparency
                </Text>
              </GlassCard>
            </View>
          </View>

          {/* Meal Card Example */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Meal Card Example
            </Text>

            <GlassCard
              variant="interactive"
              padding="sm"
              onPress={() => Alert.alert('Meal details', 'Opening meal information...')}
              style={styles.mealCard}
            >
              <GlassCard.Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop',
                }}
                style={{ height: 180 }}
                overlay={true}
                overlayIntensity={25}
              />

              <GlassCard.Header separator={true}>
                <View style={styles.mealHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.mealTitle, { color: textColor }]}>
                      Grilled Salmon Bowl
                    </Text>
                    <Text style={[styles.mealSubtitle, { color: secondaryTextColor }]}>
                      High protein, omega-3 rich
                    </Text>
                  </View>
                  <View style={styles.caloriesBadge}>
                    <Text style={styles.caloriesText}>485 cal</Text>
                  </View>
                </View>
              </GlassCard.Header>

              <GlassCard.Body>
                <View style={styles.nutritionGrid}>
                  <View style={styles.nutritionItem}>
                    <Ionicons name="fitness" size={16} color="#34C759" />
                    <Text style={[styles.nutritionLabel, { color: secondaryTextColor }]}>
                      Protein
                    </Text>
                    <Text style={[styles.nutritionValue, { color: textColor }]}>
                      42g
                    </Text>
                  </View>
                  <View style={styles.nutritionItem}>
                    <Ionicons name="leaf" size={16} color="#FF9500" />
                    <Text style={[styles.nutritionLabel, { color: secondaryTextColor }]}>
                      Carbs
                    </Text>
                    <Text style={[styles.nutritionValue, { color: textColor }]}>
                      28g
                    </Text>
                  </View>
                  <View style={styles.nutritionItem}>
                    <Ionicons name="water" size={16} color="#007AFF" />
                    <Text style={[styles.nutritionLabel, { color: secondaryTextColor }]}>
                      Fat
                    </Text>
                    <Text style={[styles.nutritionValue, { color: textColor }]}>
                      18g
                    </Text>
                  </View>
                </View>
              </GlassCard.Body>

              <GlassCard.Footer separator={true}>
                <View style={styles.mealFooter}>
                  <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={16} color="#FFD700" />
                    <Text style={[styles.ratingText, { color: textColor }]}>4.8</Text>
                    <Text style={[styles.reviewsText, { color: secondaryTextColor }]}>
                      (124 reviews)
                    </Text>
                  </View>
                  <Text style={[styles.timeText, { color: secondaryTextColor }]}>
                    25 min prep
                  </Text>
                </View>
              </GlassCard.Footer>
            </GlassCard>
          </View>

          {/* Summary Cards */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Summary Cards
            </Text>

            <View style={styles.summaryGrid}>
              {/* Daily Stats Card */}
              <GlassCard variant="elevated" padding="lg" style={styles.summaryCard}>
                <GlassCard.Header>
                  <View style={styles.summaryHeader}>
                    <Ionicons name="trending-up" size={24} color="#34C759" />
                    <Text style={[styles.summaryTitle, { color: textColor }]}>
                      Today's Progress
                    </Text>
                  </View>
                </GlassCard.Header>

                <GlassCard.Body>
                  <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                      <Text style={[styles.statValue, { color: '#34C759' }]}>1,847</Text>
                      <Text style={[styles.statLabel, { color: secondaryTextColor }]}>
                        Calories
                      </Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={[styles.statValue, { color: '#007AFF' }]}>8,542</Text>
                      <Text style={[styles.statLabel, { color: secondaryTextColor }]}>
                        Steps
                      </Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={[styles.statValue, { color: '#FF9500' }]}>2.1L</Text>
                      <Text style={[styles.statLabel, { color: secondaryTextColor }]}>
                        Water
                      </Text>
                    </View>
                  </View>
                </GlassCard.Body>

                <GlassCard.Footer>
                  <Text style={[styles.progressText, { color: secondaryTextColor }]}>
                    You're 23% ahead of your weekly goal! 🎉
                  </Text>
                </GlassCard.Footer>
              </GlassCard>

              {/* Goals Card */}
              <GlassCard variant="default" padding="md" style={styles.summaryCard}>
                <GlassCard.Header separator={true}>
                  <View style={styles.summaryHeader}>
                    <Ionicons name="flag" size={20} color="#FF3B30" />
                    <Text style={[styles.summaryTitle, { color: textColor }]}>
                      Weekly Goals
                    </Text>
                  </View>
                </GlassCard.Header>

                <GlassCard.Body>
                  <View style={styles.goalsContainer}>
                    {[
                      { label: 'Workout Sessions', current: 4, target: 5, color: '#34C759' },
                      { label: 'Protein Target', current: 285, target: 350, color: '#007AFF' },
                      { label: 'Sleep Hours', current: 42, target: 56, color: '#5856D6' },
                    ].map((goal, index) => (
                      <View key={index} style={styles.goalItem}>
                        <Text style={[styles.goalLabel, { color: secondaryTextColor }]}>
                          {goal.label}
                        </Text>
                        <View style={styles.goalProgress}>
                          <View style={styles.progressBar}>
                            <View
                              style={[
                                styles.progressFill,
                                {
                                  backgroundColor: goal.color,
                                  width: `${(goal.current / goal.target) * 100}%`,
                                },
                              ]}
                            />
                          </View>
                          <Text style={[styles.goalText, { color: textColor }]}>
                            {goal.current}/{goal.target}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </GlassCard.Body>
              </GlassCard>
            </View>
          </View>

          {/* Insight Card */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              AI Insight Card
            </Text>

            <GlassCard
              variant="elevated"
              padding="lg"
              onPress={() => Alert.alert('Insight', 'Opening detailed analysis...')}
              style={styles.insightCard}
            >
              <GlassCard.Header>
                <View style={styles.insightHeader}>
                  <View style={styles.insightIcon}>
                    <Ionicons name="sparkles" size={20} color="#FFD700" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.insightTitle, { color: textColor }]}>
                      Weekly Insight
                    </Text>
                    <Text style={[styles.insightSubtitle, { color: secondaryTextColor }]}>
                      AI-powered health analysis
                    </Text>
                  </View>
                  <View style={styles.insightBadge}>
                    <Text style={styles.badgeText}>NEW</Text>
                  </View>
                </View>
              </GlassCard.Header>

              <GlassCard.Body>
                <Text style={[styles.insightText, { color: textColor }]}>
                  Your protein intake has been consistently high this week, supporting your
                  strength training goals. Consider increasing fiber-rich vegetables to
                  optimize digestive health and nutrient absorption.
                </Text>

                <View style={styles.insightStats}>
                  <View style={styles.insightStatItem}>
                    <Text style={[styles.insightStatValue, { color: '#34C759' }]}>+15%</Text>
                    <Text style={[styles.insightStatLabel, { color: secondaryTextColor }]}>
                      Protein
                    </Text>
                  </View>
                  <View style={styles.insightStatItem}>
                    <Text style={[styles.insightStatValue, { color: '#FF9500' }]}>-8%</Text>
                    <Text style={[styles.insightStatLabel, { color: secondaryTextColor }]}>
                      Fiber
                    </Text>
                  </View>
                  <View style={styles.insightStatItem}>
                    <Text style={[styles.insightStatValue, { color: '#007AFF' }]}>+12%</Text>
                    <Text style={[styles.insightStatLabel, { color: secondaryTextColor }]}>
                      Energy
                    </Text>
                  </View>
                </View>
              </GlassCard.Body>

              <GlassCard.Footer separator={true}>
                <GlassButton
                  title="View Full Report"
                  variant="primary"
                  size="sm"
                  onPress={() => Alert.alert('Report', 'Opening full analysis...')}
                />
              </GlassCard.Footer>
            </GlassCard>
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

  // Variant Cards
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  variantCard: {
    width: '48%',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    lineHeight: 18,
  },

  // Meal Card
  mealCard: {
    marginBottom: 16,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  mealSubtitle: {
    fontSize: 14,
  },
  caloriesBadge: {
    backgroundColor: 'rgba(52, 199, 89, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  caloriesText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34C759',
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  nutritionItem: {
    alignItems: 'center',
    flex: 1,
  },
  nutritionLabel: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 2,
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  mealFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  reviewsText: {
    fontSize: 12,
    marginLeft: 4,
  },
  timeText: {
    fontSize: 12,
  },

  // Summary Cards
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryCard: {
    width: '48%',
    marginBottom: 16,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  progressText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  goalsContainer: {
    gap: 16,
  },
  goalItem: {
    gap: 8,
  },
  goalLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  goalProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(142, 142, 147, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  goalText: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 40,
  },

  // Insight Card
  insightCard: {
    marginBottom: 16,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  insightSubtitle: {
    fontSize: 13,
  },
  insightBadge: {
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FF3B30',
  },
  insightText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  insightStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  insightStatItem: {
    alignItems: 'center',
  },
  insightStatValue: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  insightStatLabel: {
    fontSize: 12,
  },
});

export default GlassCardExamples;