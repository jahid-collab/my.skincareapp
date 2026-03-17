import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Animated,
  TextInput,
  TouchableOpacity,
  FlatList,
  ImageSourcePropType,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/Colors';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { apiGet } from '@/utils/api';
import { Search } from 'lucide-react-native';

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  skin_type?: string;
  image_url?: string;
  description?: string;
}

const CATEGORIES = ['All', 'Cleanser', 'Toner', 'Serum', 'Moisturizer', 'Sunscreen', 'Eye Cream', 'Mask', 'Exfoliant'];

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
    <Animated.View style={{ width, height, borderRadius, backgroundColor: COLORS.primaryMuted, opacity }} />
  );
}

function AnimatedListItem({ index, children }: { index: number; children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 350, delay: index * 50, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 350, delay: index * 50, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

function ProductCard({ product, index }: { product: Product; index: number }) {
  const router = useRouter();
  const categoryColor = COLORS.primaryMuted;
  const categoryText = COLORS.primary;

  const handlePress = () => {
    console.log(`[Products] Opening product: ${product.name} (${product.id})`);
    router.push(`/product/${product.id}`);
  };

  return (
    <AnimatedListItem index={index}>
      <AnimatedPressable onPress={handlePress} style={{ flex: 1 }}>
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: 16,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: COLORS.border,
            boxShadow: '0 2px 8px rgba(232,116,138,0.07)',
            flex: 1,
          }}
        >
          {/* Image */}
          <View
            style={{
              height: 140,
              backgroundColor: COLORS.surfaceSecondary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {product.image_url ? (
              <Image
                source={resolveImageSource(product.image_url)}
                style={{ width: '100%', height: 140 }}
                contentFit="cover"
              />
            ) : (
              <Text style={{ fontSize: 48 }}>🧴</Text>
            )}
          </View>

          {/* Info */}
          <View style={{ padding: 12, gap: 4 }}>
            <View
              style={{
                backgroundColor: categoryColor,
                borderRadius: 6,
                paddingHorizontal: 8,
                paddingVertical: 2,
                alignSelf: 'flex-start',
              }}
            >
              <Text style={{ fontSize: 10, fontFamily: 'Nunito_600SemiBold', color: categoryText }}>
                {product.category ?? 'Skincare'}
              </Text>
            </View>
            <Text
              style={{ fontSize: 14, fontFamily: 'Nunito_700Bold', color: COLORS.text, lineHeight: 20 }}
              numberOfLines={2}
            >
              {product.name}
            </Text>
            <Text
              style={{ fontSize: 12, fontFamily: 'Nunito_500Medium', color: COLORS.textSecondary }}
              numberOfLines={1}
            >
              {product.brand}
            </Text>
          </View>
        </View>
      </AnimatedPressable>
    </AnimatedListItem>
  );
}

export default function ProductsScreen() {
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const fetchProducts = useCallback(async () => {
    console.log(`[Products] Fetching products, category: ${selectedCategory}`);
    try {
      const params = selectedCategory !== 'All' ? `?category=${encodeURIComponent(selectedCategory)}` : '';
      const data = await apiGet<Product[]>(`/api/products${params}`);
      console.log(`[Products] Fetched ${data.length} products`);
      setProducts(data);
      setError('');
    } catch (e: any) {
      console.error('[Products] Failed to fetch products:', e.message);
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    setLoading(true);
    fetchProducts();
  }, [fetchProducts]);

  const onRefresh = () => {
    console.log('[Products] Refreshing products');
    setRefreshing(true);
    fetchProducts();
  };

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    return (
      String(p.name).toLowerCase().includes(q) ||
      String(p.brand).toLowerCase().includes(q)
    );
  });

  const handleCategorySelect = (cat: string) => {
    console.log(`[Products] Selecting category: ${cat}`);
    setSelectedCategory(cat);
  };

  const handleSearch = (text: string) => {
    console.log(`[Products] Searching: ${text}`);
    setSearch(text);
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        stickyHeaderIndices={[0]}
      >
        {/* Sticky header */}
        <View style={{ backgroundColor: COLORS.background, paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 12 }}>
          <Text style={{ fontSize: 26, fontFamily: 'Nunito_800ExtraBold', color: COLORS.text, letterSpacing: -0.5, marginBottom: 14 }}>
            Products
          </Text>

          {/* Search bar */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: COLORS.surface,
              borderRadius: 14,
              paddingHorizontal: 14,
              height: 46,
              borderWidth: 1,
              borderColor: COLORS.border,
              marginBottom: 14,
              gap: 10,
            }}
          >
            <Search size={18} color={COLORS.textTertiary} />
            <TextInput
              value={search}
              onChangeText={handleSearch}
              placeholder="Search products..."
              placeholderTextColor={COLORS.textTertiary}
              style={{
                flex: 1,
                fontSize: 15,
                fontFamily: 'Nunito_400Regular',
                color: COLORS.text,
              }}
            />
          </View>

          {/* Category chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => handleCategorySelect(cat)}
                  style={{
                    backgroundColor: isActive ? COLORS.primary : COLORS.surface,
                    borderRadius: 20,
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderWidth: 1,
                    borderColor: isActive ? COLORS.primary : COLORS.border,
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontFamily: 'Nunito_600SemiBold',
                      color: isActive ? '#fff' : COLORS.textSecondary,
                    }}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Loading skeletons */}
        {loading && (
          <View style={{ paddingHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <View key={i} style={{ width: '47%', backgroundColor: COLORS.surface, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border }}>
                <SkeletonBox width="100%" height={140} borderRadius={0} />
                <View style={{ padding: 12, gap: 8 }}>
                  <SkeletonBox width={60} height={16} borderRadius={6} />
                  <SkeletonBox width="80%" height={14} />
                  <SkeletonBox width="50%" height={12} />
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Error state */}
        {!loading && error ? (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Text style={{ fontSize: 32, marginBottom: 12 }}>😕</Text>
            <Text style={{ fontSize: 16, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 6 }}>
              Couldn't load products
            </Text>
            <Text style={{ fontSize: 14, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, textAlign: 'center', marginBottom: 16 }}>
              Check your connection and try again
            </Text>
            <AnimatedPressable onPress={fetchProducts}>
              <View style={{ backgroundColor: COLORS.primaryMuted, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 }}>
                <Text style={{ fontSize: 14, fontFamily: 'Nunito_600SemiBold', color: COLORS.primary }}>Try again</Text>
              </View>
            </AnimatedPressable>
          </View>
        ) : null}

        {/* Empty state */}
        {!loading && !error && filtered.length === 0 && (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <View style={{ width: 72, height: 72, borderRadius: 22, backgroundColor: COLORS.primaryMuted, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Text style={{ fontSize: 36 }}>🔍</Text>
            </View>
            <Text style={{ fontSize: 17, fontFamily: 'Nunito_700Bold', color: COLORS.text, marginBottom: 8 }}>
              No products found
            </Text>
            <Text style={{ fontSize: 14, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, textAlign: 'center' }}>
              Try a different search or category
            </Text>
          </View>
        )}

        {/* Product grid */}
        {!loading && !error && filtered.length > 0 && (
          <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {filtered.map((product, index) => (
                <View key={product.id} style={{ width: '47%' }}>
                  <ProductCard product={product} index={index} />
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
