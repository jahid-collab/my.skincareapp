import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Animated,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
<<<<<<< HEAD
import { COLORS, PASTEL_COLORS, CARD_SHADOW } from '@/constants/Colors';
=======
import { COLORS, PASTEL_CARDS } from '@/constants/Colors';
>>>>>>> origin/main
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { authenticatedGet, authenticatedPost, authenticatedPut } from '@/utils/api';
import * as Haptics from 'expo-haptics';
import { Calendar } from 'lucide-react-native';

interface SkinLog {
  id: string;
  date: string;
  condition: string;
  notes?: string;
  morning_completed?: boolean;
  evening_completed?: boolean;
}

const CONDITIONS = [
  { key: 'great', emoji: '😍', label: 'Great' },
  { key: 'good', emoji: '😊', label: 'Good' },
  { key: 'okay', emoji: '😐', label: 'Okay' },
  { key: 'bad', emoji: '😕', label: 'Bad' },
  { key: 'terrible', emoji: '😣', label: 'Terrible' },
];

// Placeholder routine steps for the daily view
const DAILY_STEPS = [
  { time: '8:00', period: 'AM', name: 'Tatcha The Water Cream', brand: 'Tatcha', emoji: '🫙' },
  { time: '9:30', period: 'AM', name: 'Embryolisse Lait-Crème Concentré', brand: 'Embryolisse', emoji: '🧴' },
  { time: '1:00', period: 'PM', name: 'Lala Retro Whipped Refillable Moisturizer', brand: 'Drunk Elephant', emoji: '🫧' },
  { time: '4:30', period: 'PM', name: 'Soft Creme/Mask Moisturizer', brand: 'La Mer', emoji: '✨' },
];

function AnimatedListItem({ index, children }: { index: number; children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 350, delay: index * 70, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 350, delay: index * 70, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>
  );
}

function SkeletonBox({
  width,
  height,
  borderRadius = 8,
}: {
  width: number | string;
  height: number;
  borderRadius?: number;
}) {
  const opacity = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View
      style={{ width, height, borderRadius, backgroundColor: COLORS.surfaceSecondary, opacity }}
    />
  );
}

function getConditionEmoji(condition: string) {
  return CONDITIONS.find((c) => c.key === condition)?.emoji ?? '😐';
}

function getConditionLabel(condition: string) {
  return CONDITIONS.find((c) => c.key === condition)?.label ?? 'Okay';
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function computeStreak(logs: SkinLog[]): number {
  if (logs.length === 0) return 0;
  const sorted = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < sorted.length; i++) {
    const logDate = new Date(sorted[i].date);
    logDate.setHours(0, 0, 0, 0);
    const expected = new Date(today);
    expected.setDate(today.getDate() - i);
    if (logDate.getTime() === expected.getTime()) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

// Build a 7-day strip centered on today
function buildDateStrip() {
  const today = new Date();
  const days: Array<{ date: Date; dayNum: string; dayName: string }> = [];
  for (let i = -2; i <= 4; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      date: d,
      dayNum: String(d.getDate()).padStart(2, '0'),
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    });
  }
  return days;
}

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const [logs, setLogs] = useState<SkinLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedCondition, setSelectedCondition] = useState('');
  const [notes, setNotes] = useState('');
  const [morningDone, setMorningDone] = useState(false);
  const [eveningDone, setEveningDone] = useState(false);
  const [todayLogId, setTodayLogId] = useState<string | null>(null);

  const dateStrip = buildDateStrip();
  const todayIndex = 2; // index of today in the strip
  const [selectedDayIndex, setSelectedDayIndex] = useState(todayIndex);

  const selectedDay = dateStrip[selectedDayIndex];
  const selectedDayLabel = selectedDay.date.toLocaleDateString('en-US', {
    weekday: 'long',
  });
  const selectedDayNum = selectedDay.dayNum;

  const fetchLogs = useCallback(async () => {
    console.log('[Journal] Fetching skin logs');
    try {
      const data = await authenticatedGet<SkinLog[]>('/api/skin-logs');
      console.log(`[Journal] Fetched ${data.length} logs`);
      setLogs(data);
      setError('');
      const todayLog = data.find((l) => l.date?.startsWith(todayStr));
      if (todayLog) {
        setSelectedCondition(todayLog.condition ?? '');
        setNotes(todayLog.notes ?? '');
        setMorningDone(todayLog.morning_completed ?? false);
        setEveningDone(todayLog.evening_completed ?? false);
        setTodayLogId(todayLog.id);
      }
    } catch (e: any) {
      console.error('[Journal] Failed to fetch logs:', e.message);
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [todayStr]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const onRefresh = () => {
    console.log('[Journal] Refreshing logs');
    setRefreshing(true);
    fetchLogs();
  };

  const handleConditionSelect = (key: string) => {
    console.log(`[Journal] Selecting condition: ${key}`);
    setSelectedCondition(key);
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleSaveLog = async () => {
    if (!selectedCondition) return;
    console.log(
      `[Journal] Saving log: condition=${selectedCondition}, morning=${morningDone}, evening=${eveningDone}`
    );
    setSaving(true);
    try {
      const payload = {
        date: todayStr,
        condition: selectedCondition,
        notes,
        morning_completed: morningDone,
        evening_completed: eveningDone,
      };
      if (todayLogId) {
        await authenticatedPut(`/api/skin-logs/${todayLogId}`, payload);
        console.log('[Journal] Updated existing log');
      } else {
        const created = await authenticatedPost<SkinLog>('/api/skin-logs', payload);
        setTodayLogId(created.id);
        console.log('[Journal] Created new log');
      }
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      fetchLogs();
    } catch (e: any) {
      console.error('[Journal] Failed to save log:', e.message);
    } finally {
      setSaving(false);
    }
  };

  const streak = computeStreak(logs);
  const recentLogs = logs.filter((l) => !l.date?.startsWith(todayStr)).slice(0, 10);
<<<<<<< HEAD
  const todayDisplay = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
=======
>>>>>>> origin/main

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 20,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 20,
            marginBottom: 24,
            position: 'relative',
          }}
        >
          <Text
            style={{
              fontSize: 22,
              fontFamily: 'Nunito_800ExtraBold',
              color: COLORS.text,
              letterSpacing: -0.3,
            }}
          >
            Daily Routine
          </Text>
          <View style={{ position: 'absolute', right: 20 }}>
            <Calendar size={22} color={COLORS.textSecondary} />
          </View>
          {streak > 0 && (
            <View
              style={{
<<<<<<< HEAD
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: COLORS.accentYellow,
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
                gap: 4,
              }}
            >
              <Flame size={16} color={COLORS.warning} />
              <Text style={{ fontSize: 14, fontFamily: 'Nunito_700Bold', color: COLORS.warning }}>
                {streak}
                <Text style={{ fontFamily: 'Nunito_500Medium' }}> day streak</Text>
=======
                position: 'absolute',
                left: 20,
                backgroundColor: COLORS.primaryMuted,
                borderRadius: 12,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: 'Nunito_700Bold',
                  color: COLORS.primary,
                }}
              >
                🔥 {streak}
>>>>>>> origin/main
              </Text>
            </View>
          )}
        </View>

        {/* Date strip */}
        <AnimatedListItem index={0}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              gap: 8,
              marginBottom: 24,
            }}
          >
            {dateStrip.map((day, index) => {
              const isSelected = selectedDayIndex === index;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    console.log(`[Journal] Date selected: ${day.dayName} ${day.dayNum}`);
                    setSelectedDayIndex(index);
                  }}
                  style={{
                    width: 52,
                    alignItems: 'center',
                    paddingVertical: 10,
                    borderRadius: 16,
                    backgroundColor: isSelected ? COLORS.primary : 'transparent',
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      fontSize: 22,
                      fontFamily: 'Nunito_800ExtraBold',
                      color: isSelected ? '#fff' : COLORS.text,
                      lineHeight: 28,
                    }}
                  >
                    {day.dayNum}
                  </Text>
                  <Text
                    style={{
                      fontSize: 10,
                      fontFamily: 'Nunito_600SemiBold',
                      color: isSelected ? 'rgba(255,255,255,0.8)' : COLORS.textTertiary,
                      marginTop: 2,
                    }}
                  >
                    {day.dayName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </AnimatedListItem>

        {/* Selected day heading */}
        <AnimatedListItem index={1}>
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <Text
              style={{
                fontSize: 26,
                fontFamily: 'Nunito_800ExtraBold',
                color: COLORS.text,
                letterSpacing: -0.3,
              }}
            >
              {selectedDayLabel}
              {' '}
              {selectedDayNum}
            </Text>
          </View>
        </AnimatedListItem>

        {/* Daily routine steps */}
        <View style={{ paddingHorizontal: 20, marginBottom: 28 }}>
          {DAILY_STEPS.map((step, index) => {
            const cardBg = PASTEL_CARDS[index % PASTEL_CARDS.length];
            return (
              <AnimatedListItem key={index} index={index + 2}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  {/* Time */}
                  <View style={{ width: 56, alignItems: 'flex-end', paddingRight: 12 }}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontFamily: 'Nunito_700Bold',
                        color: COLORS.textSecondary,
                        lineHeight: 16,
                      }}
                    >
                      {step.time}
                    </Text>
                    <Text
                      style={{
                        fontSize: 10,
                        fontFamily: 'Nunito_500Medium',
                        color: COLORS.textTertiary,
                      }}
                    >
                      {step.period}
                    </Text>
                  </View>

                  {/* Card */}
                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: cardBg,
                      borderRadius: 20,
                      padding: 14,
                      gap: 12,
                    }}
                  >
                    <View
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 14,
                        backgroundColor: 'rgba(255,255,255,0.65)',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 26 }}>{step.emoji}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          fontFamily: 'Nunito_700Bold',
                          color: COLORS.text,
                          lineHeight: 20,
                        }}
                        numberOfLines={2}
                      >
                        {step.name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          fontFamily: 'Nunito_500Medium',
                          color: COLORS.textSecondary,
                          marginTop: 2,
                        }}
                        numberOfLines={1}
                      >
                        {step.brand}
                      </Text>
                    </View>
                  </View>
                </View>
              </AnimatedListItem>
            );
          })}
        </View>

        {/* Divider */}
        <View
          style={{
            height: 1,
            backgroundColor: COLORS.border,
            marginHorizontal: 20,
            marginBottom: 24,
          }}
        />

        {/* Log Today card */}
        <AnimatedListItem index={6}>
          <View
            style={{
              backgroundColor: COLORS.surface,
              borderRadius: 20,
              padding: 20,
              marginHorizontal: 20,
              marginBottom: 24,
              borderWidth: 1,
              borderColor: COLORS.border,
<<<<<<< HEAD
              // @ts-expect-error boxShadow is valid in RN new arch
              boxShadow: CARD_SHADOW,
=======
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
>>>>>>> origin/main
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: 'Nunito_700Bold',
                  color: COLORS.text,
                }}
              >
                Log today's skin
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: 'Nunito_500Medium',
                  color: COLORS.textTertiary,
                }}
              >
                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
            </View>

            {/* Condition selector */}
            <Text
              style={{
                fontSize: 13,
                fontFamily: 'Nunito_600SemiBold',
                color: COLORS.textSecondary,
                marginBottom: 10,
              }}
            >
              How's your skin today?
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
              {CONDITIONS.map((c) => {
                const isSelected = selectedCondition === c.key;
                return (
                  <TouchableOpacity
                    key={c.key}
                    onPress={() => handleConditionSelect(c.key)}
                    style={{
                      flex: 1,
                      alignItems: 'center',
                      paddingVertical: 10,
                      borderRadius: 14,
                      backgroundColor: isSelected ? COLORS.primaryMuted : COLORS.surfaceSecondary,
                      borderWidth: 1.5,
                      borderColor: isSelected ? COLORS.primary : 'transparent',
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={{ fontSize: 22 }}>{c.emoji}</Text>
                    <Text
                      style={{
                        fontSize: 9,
                        fontFamily: 'Nunito_600SemiBold',
                        color: isSelected ? COLORS.primary : COLORS.textTertiary,
                        marginTop: 3,
                      }}
                    >
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Checkboxes */}
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
              <TouchableOpacity
                onPress={() => {
                  console.log(`[Journal] Morning routine toggled: ${!morningDone}`);
                  setMorningDone(!morningDone);
                }}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: morningDone ? COLORS.accentYellow : COLORS.surfaceSecondary,
                  borderRadius: 12,
                  padding: 12,
                  borderWidth: 1,
<<<<<<< HEAD
                  borderColor: morningDone ? COLORS.warning : 'transparent',
=======
                  borderColor: morningDone ? '#D4A853' : 'transparent',
>>>>>>> origin/main
                }}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 18 }}>{morningDone ? '☀️' : '🌤️'}</Text>
<<<<<<< HEAD
                <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: morningDone ? COLORS.warning : COLORS.textSecondary }}>
                  Morning done
=======
                <Text
                  style={{
                    fontSize: 13,
                    fontFamily: 'Nunito_600SemiBold',
                    color: morningDone ? '#8B6914' : COLORS.textSecondary,
                  }}
                >
                  Morning
>>>>>>> origin/main
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  console.log(`[Journal] Evening routine toggled: ${!eveningDone}`);
                  setEveningDone(!eveningDone);
                }}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: eveningDone ? COLORS.accentLavender : COLORS.surfaceSecondary,
                  borderRadius: 12,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: eveningDone ? '#9B72CF' : 'transparent',
                }}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 18 }}>{eveningDone ? '🌙' : '🌑'}</Text>
                <Text
                  style={{
                    fontSize: 13,
                    fontFamily: 'Nunito_600SemiBold',
                    color: eveningDone ? '#6B4FA0' : COLORS.textSecondary,
                  }}
                >
                  Evening
                </Text>
              </TouchableOpacity>
            </View>

            {/* Notes */}
            <Text
              style={{
                fontSize: 13,
                fontFamily: 'Nunito_600SemiBold',
                color: COLORS.textSecondary,
                marginBottom: 8,
              }}
            >
              Notes (optional)
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="How did your skin feel today? Any reactions?"
              placeholderTextColor={COLORS.textTertiary}
              multiline
              numberOfLines={3}
              style={{
                backgroundColor: COLORS.surfaceSecondary,
                borderRadius: 12,
                padding: 12,
                fontSize: 14,
                fontFamily: 'Nunito_400Regular',
                color: COLORS.text,
                minHeight: 80,
                textAlignVertical: 'top',
                marginBottom: 16,
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
            />

            <AnimatedPressable onPress={handleSaveLog} disabled={!selectedCondition || saving}>
              <View
                style={{
                  backgroundColor: selectedCondition ? COLORS.primary : COLORS.textTertiary,
                  borderRadius: 14,
                  height: 50,
                  alignItems: 'center',
                  justifyContent: 'center',
<<<<<<< HEAD
                  // @ts-expect-error boxShadow is valid in RN new arch
                  boxShadow: selectedCondition ? '0 4px 16px rgba(240,123,90,0.3)' : undefined,
=======
                  boxShadow: selectedCondition ? '0 4px 16px rgba(232,133,106,0.3)' : undefined,
>>>>>>> origin/main
                }}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text
                    style={{
                      fontSize: 15,
                      fontFamily: 'Nunito_700Bold',
                      color: '#fff',
                    }}
                  >
                    {todayLogId ? 'Update log' : 'Save log'}
                  </Text>
                )}
              </View>
            </AnimatedPressable>
          </View>
        </AnimatedListItem>

        {/* Recent logs */}
        {loading ? (
          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: 16,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  gap: 8,
                }}
              >
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <SkeletonBox width={40} height={40} borderRadius={12} />
                  <View style={{ gap: 6, flex: 1 }}>
                    <SkeletonBox width="40%" height={12} />
                    <SkeletonBox width="60%" height={10} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : recentLogs.length > 0 ? (
          <View style={{ paddingHorizontal: 20 }}>
            <Text
              style={{
                fontSize: 17,
                fontFamily: 'Nunito_700Bold',
                color: COLORS.text,
                marginBottom: 14,
              }}
            >
              Recent logs
            </Text>
            <View style={{ gap: 10 }}>
              {recentLogs.map((log, index) => {
                const emoji = getConditionEmoji(log.condition);
                const label = getConditionLabel(log.condition);
                const dateLabel = formatDate(log.date);
<<<<<<< HEAD
                const pastelBg = PASTEL_COLORS[index % PASTEL_COLORS.length];
=======
                const cardBg = PASTEL_CARDS[index % PASTEL_CARDS.length];
>>>>>>> origin/main
                return (
                  <AnimatedListItem key={log.id} index={index + 7}>
                    <View
                      style={{
                        backgroundColor: cardBg,
                        borderRadius: 16,
                        padding: 16,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                        // @ts-expect-error boxShadow is valid in RN new arch
                        boxShadow: CARD_SHADOW,
                      }}
                    >
                      <View
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
<<<<<<< HEAD
                          backgroundColor: pastelBg,
=======
                          backgroundColor: 'rgba(255,255,255,0.65)',
>>>>>>> origin/main
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontSize: 22 }}>{emoji}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: 4,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 14,
                              fontFamily: 'Nunito_700Bold',
                              color: COLORS.text,
                            }}
                          >
                            {label}
                          </Text>
                          <Text
                            style={{
                              fontSize: 12,
                              fontFamily: 'Nunito_500Medium',
                              color: COLORS.textSecondary,
                            }}
                          >
                            {dateLabel}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 6 }}>
                          {log.morning_completed && (
<<<<<<< HEAD
                            <View style={{ backgroundColor: COLORS.accentYellow, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                              <Text style={{ fontSize: 10, fontFamily: 'Nunito_600SemiBold', color: COLORS.warning }}>☀️ AM</Text>
                            </View>
                          )}
                          {log.evening_completed && (
                            <View style={{ backgroundColor: COLORS.accentLavender, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                              <Text style={{ fontSize: 10, fontFamily: 'Nunito_600SemiBold', color: '#9B72CF' }}>🌙 PM</Text>
=======
                            <View
                              style={{
                                backgroundColor: 'rgba(255,255,255,0.6)',
                                borderRadius: 6,
                                paddingHorizontal: 8,
                                paddingVertical: 2,
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 10,
                                  fontFamily: 'Nunito_600SemiBold',
                                  color: COLORS.textSecondary,
                                }}
                              >
                                ☀️ AM
                              </Text>
                            </View>
                          )}
                          {log.evening_completed && (
                            <View
                              style={{
                                backgroundColor: 'rgba(255,255,255,0.6)',
                                borderRadius: 6,
                                paddingHorizontal: 8,
                                paddingVertical: 2,
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 10,
                                  fontFamily: 'Nunito_600SemiBold',
                                  color: COLORS.textSecondary,
                                }}
                              >
                                🌙 PM
                              </Text>
>>>>>>> origin/main
                            </View>
                          )}
                          {log.notes ? (
                            <Text
                              style={{
                                fontSize: 12,
                                fontFamily: 'Nunito_400Regular',
                                color: COLORS.textSecondary,
                              }}
                              numberOfLines={1}
                            >
                              {log.notes}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    </View>
                  </AnimatedListItem>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
