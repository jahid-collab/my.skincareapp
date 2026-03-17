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
import { COLORS, PASTEL_COLORS, CARD_SHADOW } from '@/constants/Colors';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { authenticatedGet, authenticatedPost, authenticatedPut } from '@/utils/api';
import * as Haptics from 'expo-haptics';
import { Flame } from 'lucide-react-native';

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
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

function SkeletonBox({ width, height, borderRadius = 8 }: { width: number | string; height: number; borderRadius?: number }) {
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
    <Animated.View style={{ width, height, borderRadius, backgroundColor: COLORS.primaryMuted, opacity }} />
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

  const handleConditionSelect = async (key: string) => {
    console.log(`[Journal] Selecting condition: ${key}`);
    setSelectedCondition(key);
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleSaveLog = async () => {
    if (!selectedCondition) return;
    console.log(`[Journal] Saving log: condition=${selectedCondition}, morning=${morningDone}, evening=${eveningDone}`);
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
  const todayDisplay = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <Text style={{ fontSize: 26, fontFamily: 'Nunito_800ExtraBold', color: COLORS.text, letterSpacing: -0.5 }}>
            Skin Journal
          </Text>
          {streak > 0 && (
            <View
              style={{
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
              </Text>
            </View>
          )}
        </View>

        {/* Log Today card */}
        <AnimatedListItem index={0}>
          <View
            style={{
              backgroundColor: COLORS.surface,
              borderRadius: 20,
              padding: 20,
              marginBottom: 24,
              borderWidth: 1,
              borderColor: COLORS.border,
              // @ts-expect-error boxShadow is valid in RN new arch
              boxShadow: CARD_SHADOW,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <Text style={{ fontSize: 16, fontFamily: 'Nunito_700Bold', color: COLORS.text }}>
                Log today
              </Text>
              <Text style={{ fontSize: 12, fontFamily: 'Nunito_500Medium', color: COLORS.textTertiary }}>
                {todayDisplay}
              </Text>
            </View>

            {/* Condition selector */}
            <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: COLORS.textSecondary, marginBottom: 10 }}>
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
                      borderRadius: 12,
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
                  borderColor: morningDone ? COLORS.warning : 'transparent',
                }}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 18 }}>{morningDone ? '☀️' : '🌤️'}</Text>
                <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: morningDone ? COLORS.warning : COLORS.textSecondary }}>
                  Morning done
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
                <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: eveningDone ? '#9B72CF' : COLORS.textSecondary }}>
                  Evening done
                </Text>
              </TouchableOpacity>
            </View>

            {/* Notes */}
            <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: COLORS.textSecondary, marginBottom: 8 }}>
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
                  borderRadius: 12,
                  height: 48,
                  alignItems: 'center',
                  justifyContent: 'center',
                  // @ts-expect-error boxShadow is valid in RN new arch
                  boxShadow: selectedCondition ? '0 4px 16px rgba(240,123,90,0.3)' : undefined,
                }}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={{ fontSize: 15, fontFamily: 'Nunito_700Bold', color: '#fff' }}>
                    {todayLogId ? 'Update log' : 'Save log'}
                  </Text>
                )}
              </View>
            </AnimatedPressable>
          </View>
        </AnimatedListItem>

        {/* Recent logs */}
        {loading ? (
          <View style={{ gap: 12 }}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={{ backgroundColor: COLORS.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border, gap: 8 }}>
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
          <View>
            <Text style={{ fontSize: 17, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 14 }}>
              Recent logs
            </Text>
            <View style={{ gap: 10 }}>
              {recentLogs.map((log, index) => {
                const emoji = getConditionEmoji(log.condition);
                const label = getConditionLabel(log.condition);
                const dateLabel = formatDate(log.date);
                const pastelBg = PASTEL_COLORS[index % PASTEL_COLORS.length];
                return (
                  <AnimatedListItem key={log.id} index={index + 1}>
                    <View
                      style={{
                        backgroundColor: COLORS.surface,
                        borderRadius: 16,
                        padding: 16,
                        borderWidth: 1,
                        borderColor: COLORS.border,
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
                          backgroundColor: pastelBg,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontSize: 22 }}>{emoji}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                          <Text style={{ fontSize: 14, fontFamily: 'Nunito_700Bold', color: COLORS.text }}>
                            {label}
                          </Text>
                          <Text style={{ fontSize: 12, fontFamily: 'Nunito_500Medium', color: COLORS.textTertiary }}>
                            {dateLabel}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 6 }}>
                          {log.morning_completed && (
                            <View style={{ backgroundColor: COLORS.accentYellow, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                              <Text style={{ fontSize: 10, fontFamily: 'Nunito_600SemiBold', color: COLORS.warning }}>☀️ AM</Text>
                            </View>
                          )}
                          {log.evening_completed && (
                            <View style={{ backgroundColor: COLORS.accentLavender, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                              <Text style={{ fontSize: 10, fontFamily: 'Nunito_600SemiBold', color: '#9B72CF' }}>🌙 PM</Text>
                            </View>
                          )}
                          {log.notes ? (
                            <Text style={{ fontSize: 12, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary }} numberOfLines={1}>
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
