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
<<<<<<< HEAD
import { COLORS, PASTEL_COLORS, CARD_SHADOW } from '@/constants/Colors';
=======
import { COLORS, PASTEL_CARDS } from '@/constants/Colors';
>>>>>>> origin/main
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { authenticatedGet } from '@/utils/api';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, ChevronRight, ScanFace, Sparkles } from 'lucide-react-native';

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

function resolveImageSource(
  source: string | number | ImageSourcePropType | undefined
): ImageSourcePropType {
  if (!source) return { uri: '' };
  if (typeof source === 'string') return { uri: source };
  return source as ImageSourcePropType;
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
<<<<<<< HEAD
      style={{ width, height, borderRadius, backgroundColor: COLORS.primaryMuted, opacity }}
=======
      style={{ width, height, borderRadius, backgroundColor: COLORS.surfaceSecondary, opacity }}
>>>>>>> origin/main
    />
  );
}

function AnimatedListItem({ index, children }: { index: number; children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 400, delay: index * 70, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 400, delay: index * 70, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>
  );
}

<<<<<<< HEAD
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
=======
const STEP_TIMES = ['8:00 AM', '9:30 AM', '11:00 AM', '1:00 PM', '3:00 PM', '4:30 PM', '7:00 PM', '9:00 PM'];
>>>>>>> origin/main

function RoutineStepRow({
  step,
  index,
  routineId,
}: {
  step: RoutineStep;
  index: number;
  routineId: string;
}) {
  const router = useRouter();
<<<<<<< HEAD
  const isMorning = routine.time_of_day === 'morning';
  const isEvening = routine.time_of_day === 'evening';
  const accentColor = isMorning ? COLORS.warning : isEvening ? '#9B72CF' : COLORS.primary;
  const cardBg = isMorning ? COLORS.accentYellow : isEvening ? COLORS.accentLavender : COLORS.primaryMuted;
  const stepCount = routine.steps?.length ?? 0;
  const stepLabel = stepCount === 1 ? '1 step' : `${stepCount} steps`;
  const timeLabel = isMorning ? 'Morning' : isEvening ? 'Evening' : 'All day';
  const TimeIcon = isMorning ? Sun : Moon;
=======
  const cardBg = PASTEL_CARDS[index % PASTEL_CARDS.length];
  const timeLabel = STEP_TIMES[index % STEP_TIMES.length];
  const productName = step.product?.name ?? 'Skincare Step';
  const brandName = step.product?.brand ?? '';
>>>>>>> origin/main

  const handlePress = () => {
    console.log(`[Routine] Tapped step: ${productName} (step ${index + 1})`);
    if (step.product?.id) {
      router.push(`/product/${step.product.id}`);
    }
  };

  return (
    <AnimatedListItem index={index}>
<<<<<<< HEAD
      <View
        style={{
          backgroundColor: COLORS.surface,
          borderRadius: 20,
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
=======
      <AnimatedPressable onPress={handlePress}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          {/* Time column */}
          <View style={{ width: 56, alignItems: 'flex-end', paddingRight: 12 }}>
            <Text
              style={{
                fontSize: 11,
                fontFamily: 'Nunito_700Bold',
                color: COLORS.textSecondary,
                lineHeight: 14,
>>>>>>> origin/main
              }}
            >
              {timeLabel.split(' ')[0]}
            </Text>
            <Text
              style={{
                fontSize: 10,
                fontFamily: 'Nunito_500Medium',
                color: COLORS.textTertiary,
              }}
            >
              {timeLabel.split(' ')[1]}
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
            {/* Product image */}
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                backgroundColor: 'rgba(255,255,255,0.6)',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {step.product?.image_url ? (
                <Image
                  source={resolveImageSource(step.product.image_url)}
                  style={{ width: 52, height: 52 }}
                  contentFit="cover"
                />
              ) : (
                <Text style={{ fontSize: 26 }}>🧴</Text>
              )}
            </View>

            {/* Text */}
            <View style={{ flex: 1 }}>
              <Text
<<<<<<< HEAD
                style={{ fontSize: 17, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 2 }}
                numberOfLines={1}
=======
                style={{
                  fontSize: 14,
                  fontFamily: 'Nunito_700Bold',
                  color: COLORS.text,
                  lineHeight: 20,
                }}
                numberOfLines={2}
>>>>>>> origin/main
              >
                {productName}
              </Text>
              {brandName ? (
                <Text
                  style={{
<<<<<<< HEAD
                    backgroundColor: cardBg,
                    borderRadius: 6,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
=======
                    fontSize: 12,
                    fontFamily: 'Nunito_500Medium',
                    color: COLORS.textSecondary,
                    marginTop: 2,
>>>>>>> origin/main
                  }}
                  numberOfLines={1}
                >
                  {brandName}
                </Text>
              ) : null}
            </View>
          </View>
<<<<<<< HEAD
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
=======
        </View>
      </AnimatedPressable>
>>>>>>> origin/main
    </AnimatedListItem>
  );
}

// Placeholder steps shown when no real steps exist
const PLACEHOLDER_STEPS: RoutineStep[] = [
  { id: 'p1', step_order: 1, product: { id: '', name: 'Gentle Cleanser', brand: 'CeraVe', image_url: undefined } },
  { id: 'p2', step_order: 2, product: { id: '', name: 'Hydrating Toner', brand: 'Tatcha', image_url: undefined } },
  { id: 'p3', step_order: 3, product: { id: '', name: 'Vitamin C Serum', brand: 'SkinCeuticals', image_url: undefined } },
  { id: 'p4', step_order: 4, product: { id: '', name: 'Moisturizer SPF 30', brand: 'EltaMD', image_url: undefined } },
];

export default function RoutineScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'All' | 'Morning' | 'Evening'>('All');

<<<<<<< HEAD
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] ?? 'gorgeous';
  const initials = (user?.name ?? 'G').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
=======
  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '✨';
>>>>>>> origin/main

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

<<<<<<< HEAD
  // Date strip
  const today = new Date();
  const dateStrip = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - 2 + i);
    return d;
  });
  const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
=======
  const filteredRoutines = routines.filter((r) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Morning') return r.time_of_day === 'morning' || r.time_of_day === 'both';
    if (activeFilter === 'Evening') return r.time_of_day === 'evening' || r.time_of_day === 'both';
    return true;
  });

  // Collect all steps from filtered routines for the timeline view
  const allSteps: Array<{ step: RoutineStep; routineId: string }> = [];
  filteredRoutines.forEach((r) => {
    (r.steps ?? []).forEach((s) => allSteps.push({ step: s, routineId: r.id }));
  });

  const displaySteps = allSteps.length > 0 ? allSteps : PLACEHOLDER_STEPS.map((s) => ({ step: s, routineId: '' }));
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
<<<<<<< HEAD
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
=======
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            marginBottom: 20,
          }}
        >
          <View>
            <Text
              style={{
                fontSize: 26,
                fontFamily: 'Nunito_800ExtraBold',
                color: COLORS.text,
                letterSpacing: -0.3,
              }}
            >
              Hi {firstName},
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontFamily: 'Nunito_500Medium',
                color: COLORS.textSecondary,
                marginTop: 2,
              }}
            >
              Transform Your Skin's Health
            </Text>
          </View>
          {/* Avatar */}
          <AnimatedPressable
            onPress={() => {
              console.log('[Routine] Avatar tapped');
            }}
          >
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
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: 'Nunito_700Bold',
                  color: COLORS.primary,
                }}
              >
                {initials}
              </Text>
            </View>
          </AnimatedPressable>
        </View>

        {/* Hero Banner */}
        <AnimatedListItem index={0}>
          <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
            <View
              style={{
                height: 160,
                borderRadius: 20,
                backgroundColor: '#F2C4A8',
                overflow: 'hidden',
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              {/* Left: text */}
              <View style={{ flex: 1, paddingLeft: 22, paddingVertical: 20 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: 'Nunito_700Bold',
                    color: 'rgba(100,50,30,0.7)',
                    letterSpacing: 1.5,
                    textTransform: 'uppercase',
                    marginBottom: 6,
                  }}
                >
                  FIND THE RIGHT
                </Text>
                <Text
                  style={{
                    fontSize: 22,
                    fontFamily: 'Nunito_800ExtraBold',
                    color: '#5C2D1E',
                    fontStyle: 'italic',
                    lineHeight: 28,
                    letterSpacing: -0.3,
                  }}
                >
                  Cream for{'\n'}your Skin
                </Text>
              </View>
              {/* Right: emoji decoration */}
              <View
                style={{
                  width: 130,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingRight: 16,
                }}
              >
                <Text style={{ fontSize: 72, lineHeight: 80 }}>🧴</Text>
              </View>
            </View>
          </View>
        </AnimatedListItem>

        {/* Scan face row */}
        <AnimatedListItem index={1}>
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <AnimatedPressable
              onPress={() => {
                console.log('[Routine] Scan face with AI tapped');
              }}
            >
              <View
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: 16,
                  paddingHorizontal: 18,
                  paddingVertical: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: COLORS.primaryMuted,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 14,
                  }}
                >
                  <ScanFace size={20} color={COLORS.primary} />
                </View>
                <Text
                  style={{
                    flex: 1,
                    fontSize: 15,
                    fontFamily: 'Nunito_600SemiBold',
                    color: COLORS.text,
                  }}
                >
                  Scan your face with AI
                </Text>
                <ChevronRight size={18} color={COLORS.textTertiary} />
              </View>
            </AnimatedPressable>
          </View>
        </AnimatedListItem>

        {/* Category filter chips */}
        <AnimatedListItem index={2}>
          <View
            style={{
              flexDirection: 'row',
              paddingHorizontal: 20,
              gap: 10,
              marginBottom: 24,
            }}
          >
            {(['All', 'Morning', 'Evening'] as const).map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <TouchableOpacity
                  key={filter}
                  onPress={() => {
                    console.log(`[Routine] Filter selected: ${filter}`);
                    setActiveFilter(filter);
                  }}
                  style={{
                    paddingHorizontal: 22,
                    paddingVertical: 10,
                    borderRadius: 24,
                    backgroundColor: isActive ? COLORS.primary : COLORS.surface,
                    borderWidth: 1,
                    borderColor: isActive ? COLORS.primary : COLORS.border,
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontFamily: 'Nunito_700Bold',
                      color: isActive ? '#fff' : COLORS.textSecondary,
                    }}
                  >
                    {filter}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </AnimatedListItem>

        {/* Section header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontFamily: 'Nunito_800ExtraBold',
              color: COLORS.text,
              letterSpacing: -0.2,
            }}
          >
            {activeFilter === 'All' ? 'My Routine' : `${activeFilter} Routine`}
>>>>>>> origin/main
          </Text>
          <AnimatedPressable
            onPress={() => {
              console.log('[Routine] New routine button tapped');
              router.push('/routine/create');
            }}
          >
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
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: 'Nunito_600SemiBold',
                  color: COLORS.primary,
                }}
              >
                New
              </Text>
            </View>
          </AnimatedPressable>
        </View>

        {/* Loading skeletons */}
        {loading && (
          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <View style={{ width: 56, alignItems: 'flex-end', paddingRight: 12 }}>
                  <SkeletonBox width={36} height={12} borderRadius={6} />
                </View>
                <View
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: COLORS.surfaceSecondary,
                    borderRadius: 20,
                    padding: 14,
                    gap: 12,
                  }}
                >
                  <SkeletonBox width={52} height={52} borderRadius={14} />
                  <View style={{ flex: 1, gap: 8 }}>
                    <SkeletonBox width="70%" height={14} />
                    <SkeletonBox width="45%" height={11} />
                  </View>
                </View>
<<<<<<< HEAD
                {[0, 1, 2].map((j) => (
                  <SkeletonBox key={j} width="100%" height={72} borderRadius={16} />
                ))}
                <SkeletonBox width="100%" height={44} borderRadius={12} />
=======
>>>>>>> origin/main
              </View>
            ))}
          </View>
        )}

        {/* Error state */}
        {!loading && error ? (
<<<<<<< HEAD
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
=======
          <View style={{ paddingHorizontal: 20 }}>
>>>>>>> origin/main
            <View
              style={{
                backgroundColor: COLORS.surface,
                borderRadius: 20,
                padding: 32,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: COLORS.border,
<<<<<<< HEAD
                // @ts-expect-error boxShadow is valid in RN new arch
                boxShadow: CARD_SHADOW,
=======
>>>>>>> origin/main
              }}
            >
              <Text style={{ fontSize: 32, marginBottom: 12 }}>😕</Text>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: 'Nunito_700Bold',
                  color: COLORS.text,
                  marginBottom: 6,
                }}
              >
                Couldn't load routines
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: 'Nunito_400Regular',
                  color: COLORS.textSecondary,
                  textAlign: 'center',
                  marginBottom: 16,
                }}
              >
                Check your connection and try again
              </Text>
              <AnimatedPressable onPress={fetchRoutines}>
                <View
                  style={{
<<<<<<< HEAD
                    backgroundColor: COLORS.primary,
                    borderRadius: 14,
                    paddingHorizontal: 28,
                    paddingVertical: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    // @ts-expect-error boxShadow is valid in RN new arch
                    boxShadow: '0 4px 16px rgba(240,123,90,0.3)',
=======
                    backgroundColor: COLORS.primaryMuted,
                    borderRadius: 10,
                    paddingHorizontal: 20,
                    paddingVertical: 10,
>>>>>>> origin/main
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontFamily: 'Nunito_600SemiBold',
                      color: COLORS.primary,
                    }}
                  >
                    Try again
                  </Text>
                </View>
              </AnimatedPressable>
            </View>
          </View>
        ) : null}

        {/* Empty state — no routines */}
        {!loading && !error && routines.length === 0 && (
          <View style={{ paddingHorizontal: 20 }}>
            <AnimatedListItem index={3}>
              <View
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: 20,
                  padding: 40,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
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
                <Text
                  style={{
                    fontSize: 18,
                    fontFamily: 'Nunito_700Bold',
                    color: COLORS.text,
                    marginBottom: 8,
                  }}
                >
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
                <AnimatedPressable
                  onPress={() => {
                    console.log('[Routine] Creating first routine from empty state');
                    router.push('/routine/create');
                  }}
                >
                  <View
                    style={{
                      backgroundColor: COLORS.primary,
                      borderRadius: 14,
                      paddingHorizontal: 28,
                      paddingVertical: 14,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                      boxShadow: '0 4px 16px rgba(232,133,106,0.3)',
                    }}
                  >
                    <Sparkles size={18} color="#fff" />
                    <Text
                      style={{
                        fontSize: 15,
                        fontFamily: 'Nunito_700Bold',
                        color: '#fff',
                      }}
                    >
                      Build first routine
                    </Text>
                  </View>
                </AnimatedPressable>
              </View>
            </AnimatedListItem>

            {/* Show placeholder steps as preview */}
            <View style={{ marginTop: 24 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: 'Nunito_600SemiBold',
                  color: COLORS.textTertiary,
                  marginBottom: 12,
                  paddingLeft: 56,
                }}
              >
                Example routine
              </Text>
              {PLACEHOLDER_STEPS.map((step, index) => (
                <RoutineStepRow key={step.id} step={step} index={index} routineId="" />
              ))}
            </View>
          </View>
        )}

        {/* Routine steps timeline */}
        {!loading && !error && routines.length > 0 && (
          <View style={{ paddingHorizontal: 20 }}>
            {displaySteps.map(({ step, routineId }, index) => (
              <RoutineStepRow key={step.id} step={step} index={index} routineId={routineId} />
            ))}
          </View>
        )}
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
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: COLORS.primary,
              alignItems: 'center',
              justifyContent: 'center',
<<<<<<< HEAD
              // @ts-expect-error boxShadow is valid in RN new arch
              boxShadow: '0 4px 20px rgba(240,123,90,0.4)',
=======
              boxShadow: '0 4px 20px rgba(232,133,106,0.4)',
>>>>>>> origin/main
            }}
          >
            <Plus size={22} color="#fff" />
          </View>
        </AnimatedPressable>
      )}
    </View>
  );
}
