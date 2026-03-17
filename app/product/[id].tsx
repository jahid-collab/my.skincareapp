import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Animated,
  TouchableOpacity,
  ActivityIndicator,
  ImageSourcePropType,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, CARD_SHADOW } from '@/constants/Colors';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { apiGet, authenticatedGet, authenticatedPost } from '@/utils/api';
import { Plus, X, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  skin_type?: string;
  image_url?: string;
  description?: string;
}

interface Routine {
  id: string;
  name: string;
  time_of_day: string;
  steps?: { id: string; step_order: number }[];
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
  return <Animated.View style={{ width, height, borderRadius, backgroundColor: COLORS.primaryMuted, opacity }} />;
}

function AddToRoutineSheet({
  visible,
  product,
  onClose,
}: {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
}) {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingToId, setAddingToId] = useState<string | null>(null);
  const [addedToId, setAddedToId] = useState<string | null>(null);
  const slideAnim = useRef(new Animated.Value(600)).current;

  useEffect(() => {
    if (visible) {
      setLoading(true);
      setAddedToId(null);
      console.log('[ProductDetail] Loading routines for add-to-routine sheet');
      authenticatedGet<Routine[]>('/api/routines')
        .then((data) => {
          console.log(`[ProductDetail] Loaded ${data.length} routines`);
          setRoutines(data);
        })
        .catch((e) => console.error('[ProductDetail] Failed to load routines:', e.message))
        .finally(() => setLoading(false));

      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, damping: 20, stiffness: 200 }).start();
    } else {
      Animated.timing(slideAnim, { toValue: 600, duration: 250, useNativeDriver: true }).start();
    }
  }, [visible]);

  const handleAddToRoutine = async (routine: Routine) => {
    if (!product) return;
    const nextOrder = (routine.steps?.length ?? 0) + 1;
    console.log(`[ProductDetail] Adding ${product.name} to routine: ${routine.name} at step ${nextOrder}`);
    setAddingToId(routine.id);
    try {
      await authenticatedPost(`/api/routines/${routine.id}/steps`, {
        product_id: product.id,
        step_order: nextOrder,
      });
      console.log('[ProductDetail] Product added to routine successfully');
      setAddedToId(routine.id);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setTimeout(onClose, 800);
    } catch (e: any) {
      console.error('[ProductDetail] Failed to add to routine:', e.message);
    } finally {
      setAddingToId(null);
    }
  };

  if (!visible) return null;

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }}>
      <TouchableOpacity
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.25)' }}
        onPress={onClose}
        activeOpacity={1}
      />
      <Animated.View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: COLORS.surface,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          maxHeight: '60%',
          transform: [{ translateY: slideAnim }],
        }}
      >
        <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 8 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: COLORS.border }} />
        </View>

        <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ fontSize: 18, fontFamily: 'Nunito_700Bold', color: COLORS.text }}>
              Add to routine
            </Text>
            <TouchableOpacity onPress={onClose}>
              <X size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={{ fontSize: 13, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, marginBottom: 16 }}>
            Choose which routine to add{' '}
            <Text style={{ fontFamily: 'Nunito_600SemiBold', color: COLORS.text }}>{product?.name}</Text>
            {' '}to
          </Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 10 }}>
          {loading ? (
            <View style={{ gap: 10 }}>
              {[0, 1].map((i) => (
                <View key={i} style={{ backgroundColor: COLORS.surfaceSecondary, borderRadius: 14, padding: 16, gap: 8 }}>
                  <SkeletonBox width="50%" height={14} />
                  <SkeletonBox width="30%" height={10} />
                </View>
              ))}
            </View>
          ) : routines.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: 24 }}>
              <Text style={{ fontSize: 32, marginBottom: 10 }}>🌸</Text>
              <Text style={{ fontSize: 15, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 6 }}>
                No routines yet
              </Text>
              <Text style={{ fontSize: 13, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, textAlign: 'center' }}>
                Create a routine first, then add products to it
              </Text>
            </View>
          ) : (
            routines.map((routine) => {
              const isAdded = addedToId === routine.id;
              const isAdding = addingToId === routine.id;
              const isMorning = routine.time_of_day === 'morning';
              const isEvening = routine.time_of_day === 'evening';
              const emoji = isMorning ? '☀️' : isEvening ? '🌙' : '✨';
              const color = isMorning ? COLORS.warning : isEvening ? '#9B72CF' : COLORS.primary;
              const bg = isMorning ? COLORS.accentYellow : isEvening ? COLORS.accentLavender : COLORS.primaryMuted;

              return (
                <TouchableOpacity
                  key={routine.id}
                  onPress={() => handleAddToRoutine(routine)}
                  disabled={isAdding || isAdded}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    padding: 16,
                    backgroundColor: isAdded ? bg : COLORS.surfaceSecondary,
                    borderRadius: 16,
                    borderWidth: 1.5,
                    borderColor: isAdded ? color : COLORS.border,
                  }}
                  activeOpacity={0.8}
                >
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 20 }}>{emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontFamily: 'Nunito_700Bold', color: COLORS.text }} numberOfLines={1}>
                      {routine.name}
                    </Text>
                    <Text style={{ fontSize: 12, fontFamily: 'Nunito_500Medium', color: COLORS.textSecondary }}>
                      {routine.steps?.length ?? 0}
                      {' '}
                      {(routine.steps?.length ?? 0) === 1 ? 'step' : 'steps'}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: isAdded ? color : COLORS.primaryMuted,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isAdding ? (
                      <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : isAdded ? (
                      <Check size={18} color="#fff" />
                    ) : (
                      <Plus size={18} color={COLORS.primary} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddSheet, setShowAddSheet] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  const fetchProduct = useCallback(async () => {
    console.log(`[ProductDetail] Fetching product: ${id}`);
    try {
      const data = await apiGet<Product>(`/api/products/${id}`);
      console.log(`[ProductDetail] Loaded product: ${data.name}`);
      setProduct(data);
      setError('');
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    } catch (e: any) {
      console.error('[ProductDetail] Failed to fetch product:', e.message);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const routineTip = product?.category === 'Cleanser'
    ? 'Use as step 1 — always cleanse first'
    : product?.category === 'Toner'
    ? 'Use after cleansing as step 2'
    : product?.category === 'Serum'
    ? 'Apply after toner, before moisturizer'
    : product?.category === 'Moisturizer'
    ? 'Apply as one of the last steps'
    : product?.category === 'Sunscreen'
    ? 'Always apply last in your morning routine'
    : 'Add to your routine for best results';

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTransparent: true,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          headerTintColor: COLORS.primary,
          title: '',
        }}
      />

      {loading ? (
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 60, paddingHorizontal: 20, paddingBottom: 120 }}>
          <SkeletonBox width="100%" height={280} borderRadius={0} />
          <View style={{ paddingTop: 20, gap: 12 }}>
            <SkeletonBox width="70%" height={28} />
            <SkeletonBox width="40%" height={18} />
            <SkeletonBox width="30%" height={24} borderRadius={8} />
            <SkeletonBox width="100%" height={80} />
          </View>
        </ScrollView>
      ) : error ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Text style={{ fontSize: 32, marginBottom: 12 }}>😕</Text>
          <Text style={{ fontSize: 16, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 6 }}>
            Couldn't load product
          </Text>
          <Text style={{ fontSize: 14, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, textAlign: 'center', marginBottom: 16 }}>
            Check your connection and try again
          </Text>
          <AnimatedPressable onPress={fetchProduct}>
            <View style={{ backgroundColor: COLORS.primaryMuted, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 }}>
              <Text style={{ fontSize: 14, fontFamily: 'Nunito_600SemiBold', color: COLORS.primary }}>Try again</Text>
            </View>
          </AnimatedPressable>
        </View>
      ) : product ? (
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          <ScrollView
            contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Hero image */}
            <View style={{ height: 300, backgroundColor: COLORS.surfaceSecondary }}>
              {product.image_url ? (
                <Image
                  source={resolveImageSource(product.image_url)}
                  style={{ width: '100%', height: 300 }}
                  contentFit="cover"
                />
              ) : (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 80 }}>🧴</Text>
                </View>
              )}
              {/* Gradient overlay at bottom */}
              <View
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 80,
                  background: 'linear-gradient(transparent, rgba(253,248,246,0.8))',
                }}
              />
            </View>

            {/* Content */}
            <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 16 }}>
              {/* Badges */}
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <View style={{
                  backgroundColor: COLORS.primaryMuted,
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                }}>
                  <Text style={{ fontSize: 11, fontFamily: 'Nunito_700Bold', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {product.category ?? 'Skincare'}
                  </Text>
                </View>
                {product.skin_type ? (
                  <View style={{
                    backgroundColor: COLORS.surfaceSecondary,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                    borderWidth: 1,
                    borderColor: COLORS.border,
                  }}>
                    <Text style={{ fontSize: 11, fontFamily: 'Nunito_600SemiBold', color: COLORS.textSecondary }}>
                      {product.skin_type}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Name & brand */}
              <View>
                <Text style={{ fontSize: 26, fontFamily: 'Nunito_800ExtraBold', color: COLORS.text, letterSpacing: -0.5, marginBottom: 4 }}>
                  {product.name}
                </Text>
                <Text style={{ fontSize: 16, fontFamily: 'Nunito_500Medium', color: COLORS.textSecondary }}>
                  {product.brand}
                </Text>
              </View>

              {/* Description */}
              {product.description ? (
                <View
                  style={{
                    backgroundColor: COLORS.surface,
                    borderRadius: 16,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: COLORS.border,
                    // @ts-expect-error boxShadow is valid in RN new arch
                    boxShadow: CARD_SHADOW,
                  }}
                >
                  <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: COLORS.textSecondary, marginBottom: 8 }}>
                    About this product
                  </Text>
                  <Text style={{ fontSize: 14, fontFamily: 'Nunito_400Regular', color: COLORS.text, lineHeight: 22 }}>
                    {product.description}
                  </Text>
                </View>
              ) : null}

              {/* Routine tip */}
              <View
                style={{
                  backgroundColor: COLORS.primaryMuted,
                  borderRadius: 16,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                }}
              >
                <Text style={{ fontSize: 28 }}>💡</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontFamily: 'Nunito_700Bold', color: COLORS.primary, marginBottom: 2 }}>
                    Routine tip
                  </Text>
                  <Text style={{ fontSize: 13, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, lineHeight: 20 }}>
                    {routineTip}
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Add to Routine CTA */}
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              paddingHorizontal: 20,
              paddingBottom: insets.bottom + 16,
              paddingTop: 12,
              backgroundColor: COLORS.background,
              borderTopWidth: 1,
              borderTopColor: COLORS.border,
            }}
          >
            <AnimatedPressable
              onPress={() => {
                console.log(`[ProductDetail] Opening add-to-routine sheet for: ${product.name}`);
                setShowAddSheet(true);
              }}
            >
              <View
                style={{
                  backgroundColor: COLORS.primary,
                  borderRadius: 16,
                  height: 54,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 8,
                  // @ts-expect-error boxShadow is valid in RN new arch
                  boxShadow: '0 4px 16px rgba(240,123,90,0.35)',
                }}
              >
                <Plus size={20} color="#fff" />
                <Text style={{ fontSize: 17, fontFamily: 'Nunito_700Bold', color: '#fff' }}>
                  Add to routine
                </Text>
              </View>
            </AnimatedPressable>
          </View>
        </Animated.View>
      ) : null}

      <AddToRoutineSheet
        visible={showAddSheet}
        product={product}
        onClose={() => {
          console.log('[ProductDetail] Closing add-to-routine sheet');
          setShowAddSheet(false);
        }}
      />
    </View>
  );
}
