import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Animated,
  TouchableOpacity,
  RefreshControl,
  ImageSourcePropType,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, PASTEL_COLORS, CARD_SHADOW } from '@/constants/Colors';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { authenticatedGet } from '@/utils/api';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Sparkles, Sun, Moon } from 'lucide-react-native';

interface RoutineStep {
  id: string;
  step_order: number;
  product?: {
    id: string;
    name: string;
    brand: string;
    image_url?: string;
  };
}

interface Routine {
  id: string;
  name: string;
  time_of_day: 'morning' | 'evening' | 'both';
  steps?: RoutineStep[];
}

function resolveImageSource(source: string | number | ImageSourcePropType | undefined): ImageSourcePropType {
  if (!source) return { uri: '' };
  if (typeof source === 'string') return { uri: source };
  return source as ImageSourcePropType;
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
    <Animated.View
      style={{ width, height, borderRadius, backgroundColor: COLORS.primaryMuted, opacity }}
    />
  );
}

function AnimatedListItem({ index, children }: { index: number; children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 400, delay: index * 80, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 400, delay: index * 80, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

function RoutineStepRow({ step, index }: { step: RoutineStep; index: number }) {
  const pastelBg = PASTEL_COLORS[index % PASTEL_COLORS.length];
  const stepNum = String(index + 1);
  const productName = step.product?.name ?? 'Unknown product';
  const brandName = step.product?.brand ?? '';

  return (
    <AnimatedListItem index={index}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: pastelBg,
          borderRadius: 16,
          // @ts-expect-error borderCurve is valid in RN new arch
          borderCurve: 'continuous',
          padding: 14,
          marginBottom: 10,
          gap: 14,
        }}
      >
        {/* Product image */}
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 12,
            overflow: 'hidden',
            backgroundColor: 'rgba(255,255,255,0.6)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {step.product?.image_url ? (
            <Image
              source={resolveImageSource(step.product.image_url)}
              style={{ width: 56, height: 56 }}
              contentFit="cover"
            />
          ) : (
            <Text style={{ fontSize: 26 }}>🧴</Text>
          )}
        </View>

        {/* Info */}
        <View style={{ flex: 1 }}>
          <Text
            style={{ fontSize: 15, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 2 }}
            numberOfLines={2}
          >
            {productName}
          </Text>
          {brandName ? (
            <Text style={{ fontSize: 12, fontFamily: 'Nunito_500Medium', color: COLORS.textSecondary }} numberOfLines={1}>
              {brandName}
            </Text>
          ) : null}
        </View>

        {/* Step badge */}
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: 'rgba(255,255,255,0.7)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 12, fontFamily: 'Nunito_700Bold', color: COLORS.textSecondary }}>
            {stepNum}
          </Text>
        </View>
      </View>
    </AnimatedListItem>
  );
}

function RoutineCard({ routine, index }: { routine: Routine; index: number }) {
  const router = useRouter();
  const isMorning = routine.time_of_day === 'morning';
  const isEvening = routine.time_of_day === 'evening';
  const accentColor = isMorning ? COLORS.warning : isEvening ? '#9B72CF' : COLORS.primary;
  const cardBg = isMorning ? COLORS.accentYellow : isEvening ? COLORS.accentLavender : COLORS.primaryMuted;
  const stepCount = routine.steps?.length ?? 0;
  const stepLabel = stepCount === 1 ? '1 step' : `${stepCount} steps`;
  const timeLabel = isMorning ? 'Morning' : isEvening ? 'Evening' : 'All day';
  const TimeIcon = isMorning ? Sun : Moon;

  const handlePress = () => {
    console.log(`[Routine] Opening routine: ${routine.name} (${routine.id})`);
    router.push(`/routine/${routine.id}`);
  };

  const handleStart = () => {
    console.log(`[Routine] Starting routine: ${routine.name}`);
    router.push(`/routine/${routine.id}`);
  };

  return (
    <AnimatedListItem index={index}>
      <View
        style={{
          backgroundColor: COLORS.surface,
          borderRadius: 20,
          // @ts-expect-error borderCurve is valid in RN new arch
          borderCurve: 'continuous',
          padding: 20,
          marginBottom: 16,
          borderWidth: 1,
          borderColor: COLORS.border,
          // @ts-expect-error boxShadow is valid in RN new arch
          boxShadow: CARD_SHADOW,
        }}
      >
        {/* Header */}
        <AnimatedPressable onPress={handlePress}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: cardBg,
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
              }}
            >
              <TimeIcon size={22} color={accentColor} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{ fontSize: 17, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 2 }}
                numberOfLines={1}
              >
                {routine.name}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View
                  style={{
                    backgroundColor: cardBg,
                    borderRadius: 6,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                  }}
                >
                  <Text style={{ fontSize: 11, fontFamily: 'Nunito_600SemiBold', color: accentColor }}>
                    {timeLabel}
                  </Text>
                </View>
                <Text style={{ fontSize: 12, fontFamily: 'Nunito_500Medium', color: COLORS.textTertiary }}>
                  {stepLabel}
                </Text>
              </View>
            </View>
          </View>
        </AnimatedPressable>

        {/* Step rows */}
        {stepCount > 0 && (
          <View style={{ marginBottom: 14 }}>
            {(routine.steps ?? []).slice(0, 4).map((step, i) => (
              <RoutineStepRow key={step.id} step={step} index={i} />
            ))}
            {stepCount > 4 && (
              <Text style={{ fontSize: 12, fontFamily: 'Nunito_500Medium', color: COLORS.textTertiary, textAlign: 'center', marginTop: 2 }}>
                +{stepCount - 4} more steps
              </Text>
            )}
          </View>
        )}

        {/* Start button */}
        <AnimatedPressable onPress={handleStart}>
          <View
            style={{
              backgroundColor: accentColor,
              borderRadius: 12,
              height: 44,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 15, fontFamily: 'Nunito_700Bold', color: '#fff' }}>
              Start routine
            </Text>
          </View>
        </AnimatedPressable>
      </View>
    </AnimatedListItem>
  );
}

export default function RoutineScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] ?? 'gorgeous';
  const initials = (user?.name ?? 'G').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  const fetchRoutines = useCallback(async () => {
    console.log('[Routine] Fetching routines');
    try {
      const data = await authenticatedGet<{ routines: Routine[] } | Routine[]>('/api/routines');
      const list = Array.isArray(data) ? data : (data as { routines: Routine[] }).routines ?? [];
      console.log(`[Routine] Fetched ${list.length} routines`);
      setRoutines(list);
      setError('');
    } catch (e: any) {
      console.error('[Routine] Failed to fetch routines:', e.message);
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRoutines();
  }, [fetchRoutines]);

  const onRefresh = () => {
    console.log('[Routine] Refreshing routines');
    setRefreshing(true);
    fetchRoutines();
  };

  // Date strip
  const today = new Date();
  const dateStrip = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - 2 + i);
    return d;
  });
  const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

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
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <View>
            <Text style={{ fontSize: 13, fontFamily: 'Nunito_500Medium', color: COLORS.textTertiary, marginBottom: 2 }}>
              {greeting}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 28, fontFamily: 'Nunito_800ExtraBold', color: COLORS.text, letterSpacing: -0.5 }}>
                {firstName}
              </Text>
              <Text style={{ fontSize: 24 }}>✨</Text>
            </View>
          </View>
          {/* Avatar */}
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: COLORS.primaryMuted,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 2,
              borderColor: COLORS.primary,
            }}
          >
            <Text style={{ fontSize: 15, fontFamily: 'Nunito_700Bold', color: COLORS.primary }}>
              {initials}
            </Text>
          </View>
        </View>

        {/* Date strip */}
        <AnimatedListItem index={0}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              backgroundColor: COLORS.surface,
              borderRadius: 16,
              // @ts-expect-error borderCurve is valid in RN new arch
              borderCurve: 'continuous',
              padding: 12,
              marginBottom: 24,
              borderWidth: 1,
              borderColor: COLORS.border,
              // @ts-expect-error boxShadow is valid in RN new arch
              boxShadow: CARD_SHADOW,
            }}
          >
            {dateStrip.map((d, i) => {
              const isToday = d.toDateString() === today.toDateString();
              const dayName = DAY_NAMES[d.getDay()];
              const dayNum = String(d.getDate());
              return (
                <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                  <Text
                    style={{
                      fontSize: 10,
                      fontFamily: 'Nunito_700Bold',
                      color: isToday ? COLORS.primary : COLORS.textTertiary,
                      letterSpacing: 0.5,
                    }}
                  >
                    {dayName}
                  </Text>
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: isToday ? COLORS.primary : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 16,
                        fontFamily: 'Nunito_700Bold',
                        color: isToday ? '#fff' : COLORS.text,
                      }}
                    >
                      {dayNum}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </AnimatedListItem>

        {/* Section header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <Text style={{ fontSize: 18, fontFamily: 'Nunito_700Bold', color: COLORS.text }}>
            My routines
          </Text>
          <AnimatedPressable onPress={() => {
            console.log('[Routine] Opening create routine sheet');
            router.push('/routine/create');
          }}>
            <View
              style={{
                backgroundColor: COLORS.primaryMuted,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 6,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Plus size={14} color={COLORS.primary} />
              <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: COLORS.primary }}>
                New
              </Text>
            </View>
          </AnimatedPressable>
        </View>

        {/* Loading skeletons */}
        {loading && (
          <View style={{ gap: 16 }}>
            {[0, 1].map((i) => (
              <View
                key={i}
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: 20,
                  padding: 20,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  gap: 12,
                }}
              >
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <SkeletonBox width={44} height={44} borderRadius={14} />
                  <View style={{ gap: 8, flex: 1 }}>
                    <SkeletonBox width="60%" height={14} />
                    <SkeletonBox width="40%" height={10} />
                  </View>
                </View>
                {[0, 1, 2].map((j) => (
                  <SkeletonBox key={j} width="100%" height={72} borderRadius={16} />
                ))}
                <SkeletonBox width="100%" height={44} borderRadius={12} />
              </View>
            ))}
          </View>
        )}

        {/* Error state */}
        {!loading && error ? (
          <View
            style={{
              backgroundColor: COLORS.surface,
              borderRadius: 20,
              padding: 32,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: COLORS.border,
            }}
          >
            <Text style={{ fontSize: 32, marginBottom: 12 }}>😕</Text>
            <Text style={{ fontSize: 16, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 6 }}>
              Couldn't load routines
            </Text>
            <Text style={{ fontSize: 14, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, textAlign: 'center', marginBottom: 16 }}>
              Check your connection and try again
            </Text>
            <AnimatedPressable onPress={fetchRoutines}>
              <View style={{ backgroundColor: COLORS.primaryMuted, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 }}>
                <Text style={{ fontSize: 14, fontFamily: 'Nunito_600SemiBold', color: COLORS.primary }}>Try again</Text>
              </View>
            </AnimatedPressable>
          </View>
        ) : null}

        {/* Empty state */}
        {!loading && !error && routines.length === 0 && (
          <AnimatedListItem index={1}>
            <View
              style={{
                backgroundColor: COLORS.surface,
                borderRadius: 20,
                // @ts-expect-error borderCurve is valid in RN new arch
                borderCurve: 'continuous',
                padding: 40,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: COLORS.border,
                // @ts-expect-error boxShadow is valid in RN new arch
                boxShadow: CARD_SHADOW,
              }}
            >
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 24,
                  backgroundColor: COLORS.primaryMuted,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <Text style={{ fontSize: 40 }}>🌸</Text>
              </View>
              <Text style={{ fontSize: 18, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 8 }}>
                No routines yet
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: 'Nunito_400Regular',
                  color: COLORS.textSecondary,
                  textAlign: 'center',
                  lineHeight: 22,
                  marginBottom: 24,
                  maxWidth: 260,
                }}
              >
                Build your first skincare routine and start your glow journey
              </Text>
              <AnimatedPressable onPress={() => {
                console.log('[Routine] Creating first routine from empty state');
                router.push('/routine/create');
              }}>
                <View
                  style={{
                    backgroundColor: COLORS.primary,
                    borderRadius: 14,
                    paddingHorizontal: 28,
                    paddingVertical: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    // @ts-expect-error boxShadow is valid in RN new arch
                    boxShadow: '0 4px 16px rgba(240,123,90,0.3)',
                  }}
                >
                  <Sparkles size={18} color="#fff" />
                  <Text style={{ fontSize: 15, fontFamily: 'Nunito_700Bold', color: '#fff' }}>
                    Build first routine
                  </Text>
                </View>
              </AnimatedPressable>
            </View>
          </AnimatedListItem>
        )}

        {/* Routine cards */}
        {!loading && !error && routines.map((routine, index) => (
          <RoutineCard key={routine.id} routine={routine} index={index + 1} />
        ))}
      </ScrollView>

      {/* FAB */}
      {!loading && routines.length > 0 && (
        <AnimatedPressable
          onPress={() => {
            console.log('[Routine] FAB: creating new routine');
            router.push('/routine/create');
          }}
          style={{
            position: 'absolute',
            bottom: insets.bottom + 90,
            right: 20,
          }}
        >
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: COLORS.primary,
              alignItems: 'center',
              justifyContent: 'center',
              // @ts-expect-error boxShadow is valid in RN new arch
              boxShadow: '0 4px 20px rgba(240,123,90,0.4)',
            }}
          >
            <Plus size={24} color="#fff" />
          </View>
        </AnimatedPressable>
      )}
    </View>
  );
}
