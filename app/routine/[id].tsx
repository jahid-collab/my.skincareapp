import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Animated,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ImageSourcePropType,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/Colors';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { authenticatedGet, authenticatedPost, authenticatedPut, authenticatedDelete } from '@/utils/api';
import * as Haptics from 'expo-haptics';
import { Pencil, Plus, Trash2, Check, X, ChevronRight } from 'lucide-react-native';

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  image_url?: string;
}

interface RoutineStep {
  id: string;
  step_order: number;
  notes?: string;
  product?: Product;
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
  return <Animated.View style={{ width, height, borderRadius, backgroundColor: COLORS.primaryMuted, opacity }} />;
}

function AnimatedListItem({ index, children }: { index: number; children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 350, delay: index * 60, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 350, delay: index * 60, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

function ProductPickerSheet({
  visible,
  onClose,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  onSelect: (product: Product) => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const slideAnim = useRef(new Animated.Value(600)).current;

  useEffect(() => {
    if (visible) {
      setLoading(true);
      console.log('[RoutineDetail] Loading products for picker');
      authenticatedGet<Product[]>('/api/products')
        .then((data) => {
          console.log(`[RoutineDetail] Loaded ${data.length} products for picker`);
          setProducts(data);
        })
        .catch((e) => console.error('[RoutineDetail] Failed to load products:', e.message))
        .finally(() => setLoading(false));

      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, damping: 20, stiffness: 200 }).start();
    } else {
      Animated.timing(slideAnim, { toValue: 600, duration: 250, useNativeDriver: true }).start();
    }
  }, [visible]);

  const filtered = products.filter((p) =>
    String(p.name).toLowerCase().includes(search.toLowerCase()) ||
    String(p.brand).toLowerCase().includes(search.toLowerCase())
  );

  if (!visible) return null;

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }}>
      <TouchableOpacity
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' }}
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
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          maxHeight: '75%',
          transform: [{ translateY: slideAnim }],
        }}
      >
        {/* Handle */}
        <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 8 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: COLORS.border }} />
        </View>

        <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <Text style={{ fontSize: 18, fontFamily: 'Nunito_700Bold', color: COLORS.text }}>
              Add a product
            </Text>
            <TouchableOpacity onPress={onClose}>
              <X size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: COLORS.surfaceSecondary,
              borderRadius: 12,
              paddingHorizontal: 12,
              height: 42,
              borderWidth: 1,
              borderColor: COLORS.border,
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 16 }}>🔍</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search products..."
              placeholderTextColor={COLORS.textTertiary}
              style={{ flex: 1, fontSize: 14, fontFamily: 'Nunito_400Regular', color: COLORS.text }}
            />
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 8 }}>
          {loading ? (
            <View style={{ gap: 10, paddingTop: 8 }}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 12, backgroundColor: COLORS.surfaceSecondary, borderRadius: 14 }}>
                  <SkeletonBox width={48} height={48} borderRadius={12} />
                  <View style={{ gap: 6, flex: 1 }}>
                    <SkeletonBox width="60%" height={12} />
                    <SkeletonBox width="40%" height={10} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            filtered.map((product) => (
              <TouchableOpacity
                key={product.id}
                onPress={() => {
                  console.log(`[RoutineDetail] Selected product: ${product.name}`);
                  onSelect(product);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  backgroundColor: COLORS.surfaceSecondary,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                }}
                activeOpacity={0.8}
              >
                <View style={{ width: 48, height: 48, borderRadius: 12, overflow: 'hidden', backgroundColor: COLORS.primaryMuted }}>
                  {product.image_url ? (
                    <Image source={resolveImageSource(product.image_url)} style={{ width: 48, height: 48 }} contentFit="cover" />
                  ) : (
                    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: 22 }}>🧴</Text>
                    </View>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontFamily: 'Nunito_700Bold', color: COLORS.text }} numberOfLines={1}>
                    {product.name}
                  </Text>
                  <Text style={{ fontSize: 12, fontFamily: 'Nunito_500Medium', color: COLORS.textSecondary }}>
                    {product.brand}
                  </Text>
                </View>
                <View style={{ backgroundColor: COLORS.primaryMuted, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                  <Text style={{ fontSize: 10, fontFamily: 'Nunito_600SemiBold', color: COLORS.primary }}>
                    {product.category}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

export default function RoutineDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [routine, setRoutine] = useState<Routine | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [addingStep, setAddingStep] = useState(false);
  const [deletingStepId, setDeletingStepId] = useState<string | null>(null);

  const fetchRoutine = useCallback(async () => {
    console.log(`[RoutineDetail] Fetching routine: ${id}`);
    try {
      const data = await authenticatedGet<Routine>(`/api/routines/${id}`);
      console.log(`[RoutineDetail] Loaded routine: ${data.name} with ${data.steps?.length ?? 0} steps`);
      setRoutine(data);
      setNameInput(data.name);
      setError('');
    } catch (e: any) {
      console.error('[RoutineDetail] Failed to fetch routine:', e.message);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRoutine();
  }, [fetchRoutine]);

  const handleSaveName = async () => {
    if (!nameInput.trim() || !routine) return;
    console.log(`[RoutineDetail] Saving routine name: ${nameInput}`);
    setSavingName(true);
    try {
      await authenticatedPut(`/api/routines/${id}`, {
        name: nameInput.trim(),
        time_of_day: routine.time_of_day,
      });
      console.log('[RoutineDetail] Routine name saved');
      setRoutine({ ...routine, name: nameInput.trim() });
      setEditingName(false);
    } catch (e: any) {
      console.error('[RoutineDetail] Failed to save name:', e.message);
    } finally {
      setSavingName(false);
    }
  };

  const handleAddStep = async (product: Product) => {
    if (!routine) return;
    setShowPicker(false);
    setAddingStep(true);
    const nextOrder = (routine.steps?.length ?? 0) + 1;
    console.log(`[RoutineDetail] Adding step: ${product.name} at order ${nextOrder}`);
    try {
      await authenticatedPost(`/api/routines/${id}/steps`, {
        product_id: product.id,
        step_order: nextOrder,
      });
      console.log('[RoutineDetail] Step added successfully');
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      fetchRoutine();
    } catch (e: any) {
      console.error('[RoutineDetail] Failed to add step:', e.message);
    } finally {
      setAddingStep(false);
    }
  };

  const handleDeleteStep = async (stepId: string, stepName: string) => {
    console.log(`[RoutineDetail] Deleting step: ${stepName} (${stepId})`);
    setDeletingStepId(stepId);
    try {
      await authenticatedDelete(`/api/routines/${id}/steps/${stepId}`);
      console.log('[RoutineDetail] Step deleted');
      if (process.env.EXPO_OS === 'ios') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      fetchRoutine();
    } catch (e: any) {
      console.error('[RoutineDetail] Failed to delete step:', e.message);
    } finally {
      setDeletingStepId(null);
    }
  };

  const isMorning = routine?.time_of_day === 'morning';
  const isEvening = routine?.time_of_day === 'evening';
  const badgeColor = isMorning ? '#FFF8E7' : isEvening ? '#F0EBF8' : COLORS.primaryMuted;
  const badgeText = isMorning ? '#F4A261' : isEvening ? '#9B72CF' : COLORS.primary;
  const timeLabel = isMorning ? '☀️ Morning' : isEvening ? '🌙 Evening' : '✨ All day';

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

      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 60,
          paddingHorizontal: 20,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={{ gap: 16 }}>
            <SkeletonBox width="70%" height={32} borderRadius={10} />
            <SkeletonBox width="30%" height={24} borderRadius={8} />
            {[0, 1, 2].map((i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border }}>
                <SkeletonBox width={52} height={52} borderRadius={14} />
                <View style={{ gap: 8, flex: 1 }}>
                  <SkeletonBox width="60%" height={14} />
                  <SkeletonBox width="40%" height={10} />
                </View>
              </View>
            ))}
          </View>
        ) : error ? (
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <Text style={{ fontSize: 32, marginBottom: 12 }}>😕</Text>
            <Text style={{ fontSize: 16, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 6 }}>
              Couldn't load routine
            </Text>
            <AnimatedPressable onPress={fetchRoutine}>
              <View style={{ backgroundColor: COLORS.primaryMuted, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 }}>
                <Text style={{ fontSize: 14, fontFamily: 'Nunito_600SemiBold', color: COLORS.primary }}>Try again</Text>
              </View>
            </AnimatedPressable>
          </View>
        ) : routine ? (
          <>
            {/* Header */}
            <View style={{ marginBottom: 24 }}>
              {editingName ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <TextInput
                    value={nameInput}
                    onChangeText={setNameInput}
                    autoFocus
                    style={{
                      flex: 1,
                      fontSize: 26,
                      fontFamily: 'Nunito_800ExtraBold',
                      color: COLORS.text,
                      backgroundColor: COLORS.surface,
                      borderRadius: 12,
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderWidth: 1.5,
                      borderColor: COLORS.primary,
                    }}
                  />
                  <TouchableOpacity
                    onPress={handleSaveName}
                    style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' }}
                  >
                    {savingName ? <ActivityIndicator color="#fff" size="small" /> : <Check size={18} color="#fff" />}
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => { setEditingName(false); setNameInput(routine.name); }}
                    style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.surfaceSecondary, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <X size={18} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <Text style={{ flex: 1, fontSize: 28, fontFamily: 'Nunito_800ExtraBold', color: COLORS.text, letterSpacing: -0.5 }}>
                    {routine.name}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      console.log('[RoutineDetail] Editing routine name');
                      setEditingName(true);
                    }}
                    style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: COLORS.primaryMuted, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Pencil size={16} color={COLORS.primary} />
                  </TouchableOpacity>
                </View>
              )}

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ backgroundColor: badgeColor, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 }}>
                  <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: badgeText }}>
                    {timeLabel}
                  </Text>
                </View>
                <Text style={{ fontSize: 13, fontFamily: 'Nunito_500Medium', color: COLORS.textTertiary }}>
                  {routine.steps?.length ?? 0}
                  {' '}
                  {(routine.steps?.length ?? 0) === 1 ? 'step' : 'steps'}
                </Text>
              </View>
            </View>

            {/* Steps */}
            {(routine.steps?.length ?? 0) === 0 ? (
              <AnimatedListItem index={0}>
                <View
                  style={{
                    backgroundColor: COLORS.surface,
                    borderRadius: 20,
                    padding: 32,
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: COLORS.border,
                    marginBottom: 20,
                  }}
                >
                  <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: COLORS.primaryMuted, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                    <Text style={{ fontSize: 32 }}>🧴</Text>
                  </View>
                  <Text style={{ fontSize: 16, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 6 }}>
                    No steps yet
                  </Text>
                  <Text style={{ fontSize: 14, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22 }}>
                    Add products to build your routine step by step
                  </Text>
                </View>
              </AnimatedListItem>
            ) : (
              <View style={{ gap: 10, marginBottom: 20 }}>
                {(routine.steps ?? []).map((step, index) => (
                  <AnimatedListItem key={step.id} index={index}>
                    <View
                      style={{
                        backgroundColor: COLORS.surface,
                        borderRadius: 16,
                        padding: 16,
                        borderWidth: 1,
                        borderColor: COLORS.border,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 14,
                        boxShadow: '0 2px 8px rgba(232,116,138,0.06)',
                      }}
                    >
                      {/* Step number */}
                      <View
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 14,
                          backgroundColor: COLORS.primaryMuted,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontSize: 12, fontFamily: 'Nunito_700Bold', color: COLORS.primary }}>
                          {step.step_order}
                        </Text>
                      </View>

                      {/* Product image */}
                      <View style={{ width: 52, height: 52, borderRadius: 14, overflow: 'hidden', backgroundColor: COLORS.surfaceSecondary }}>
                        {step.product?.image_url ? (
                          <Image source={resolveImageSource(step.product.image_url)} style={{ width: 52, height: 52 }} contentFit="cover" />
                        ) : (
                          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontSize: 24 }}>🧴</Text>
                          </View>
                        )}
                      </View>

                      {/* Product info */}
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 14, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 2 }} numberOfLines={1}>
                          {step.product?.name ?? 'Unknown product'}
                        </Text>
                        <Text style={{ fontSize: 12, fontFamily: 'Nunito_500Medium', color: COLORS.textSecondary, marginBottom: 4 }} numberOfLines={1}>
                          {step.product?.brand ?? ''}
                        </Text>
                        {step.product?.category ? (
                          <View style={{ backgroundColor: COLORS.primaryMuted, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' }}>
                            <Text style={{ fontSize: 10, fontFamily: 'Nunito_600SemiBold', color: COLORS.primary }}>
                              {step.product.category}
                            </Text>
                          </View>
                        ) : null}
                        {step.notes ? (
                          <Text style={{ fontSize: 12, fontFamily: 'Nunito_400Regular', color: COLORS.textTertiary, marginTop: 4 }} numberOfLines={2}>
                            {step.notes}
                          </Text>
                        ) : null}
                      </View>

                      {/* Delete button */}
                      <TouchableOpacity
                        onPress={() => handleDeleteStep(step.id, step.product?.name ?? 'step')}
                        style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFF5F5', alignItems: 'center', justifyContent: 'center' }}
                      >
                        {deletingStepId === step.id ? (
                          <ActivityIndicator size="small" color={COLORS.danger} />
                        ) : (
                          <Trash2 size={16} color={COLORS.danger} />
                        )}
                      </TouchableOpacity>
                    </View>
                  </AnimatedListItem>
                ))}
              </View>
            )}

            {/* Add Step button */}
            <AnimatedPressable
              onPress={() => {
                console.log('[RoutineDetail] Opening product picker');
                setShowPicker(true);
              }}
              disabled={addingStep}
            >
              <View
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: 16,
                  height: 52,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 8,
                  borderWidth: 1.5,
                  borderColor: COLORS.primary,
                  borderStyle: 'dashed',
                }}
              >
                {addingStep ? (
                  <ActivityIndicator color={COLORS.primary} />
                ) : (
                  <>
                    <Plus size={18} color={COLORS.primary} />
                    <Text style={{ fontSize: 15, fontFamily: 'Nunito_700Bold', color: COLORS.primary }}>
                      Add step
                    </Text>
                  </>
                )}
              </View>
            </AnimatedPressable>
          </>
        ) : null}
      </ScrollView>

      <ProductPickerSheet
        visible={showPicker}
        onClose={() => {
          console.log('[RoutineDetail] Closing product picker');
          setShowPicker(false);
        }}
        onSelect={handleAddStep}
      />
    </View>
  );
}
