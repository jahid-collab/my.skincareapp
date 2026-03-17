import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Animated,
  TextInput,
  TouchableOpacity,
  ImageSourcePropType,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
<<<<<<< HEAD
import { COLORS, CARD_SHADOW } from '@/constants/Colors';
=======
import { COLORS, PASTEL_CARDS } from '@/constants/Colors';
>>>>>>> origin/main
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Search, Heart } from 'lucide-react-native';
import { BACKEND_URL } from '@/utils/api';

const BASE_URL = BACKEND_URL || 'https://uhqwkrf7m6yfh4t2xr9t4gsgc7gy7yjy.app.specular.dev';

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price?: number | string;
  skin_type?: string;
  image_url?: string;
  description?: string;
  relevance_reason?: string;
}

interface SearchResult {
  products: Product[];
  ai_summary: string;
}

const CATEGORIES = ['All', 'Cleanser', 'Toner', 'Serum', 'Moisturizer', 'Sunscreen', 'Eye Cream', 'Mask', 'Exfoliant'];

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
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);
  return (
    <Animated.View
      style={{ width, height, borderRadius, backgroundColor: COLORS.surfaceSecondary, opacity }}
    />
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
  }, [index, opacity, translateY]);
  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>
  );
}

function CategoryChip({
  cat,
  isActive,
  onPress,
}: {
  cat: string;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: isActive ? COLORS.primary : COLORS.surface,
        borderWidth: 1,
        borderColor: isActive ? COLORS.primary : COLORS.border,
      }}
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
}

function ProductCard({
  product,
  index,
  isAiResult,
}: {
  product: Product;
  index: number;
  isAiResult: boolean;
}) {
  const router = useRouter();
<<<<<<< HEAD
  const [favorited, setFavorited] = useState(false);
=======
  const [hearted, setHearted] = useState(false);
  const cardBg = PASTEL_CARDS[index % PASTEL_CARDS.length];
>>>>>>> origin/main

  const rawPrice = product.price;
  const priceNum =
    rawPrice !== undefined && rawPrice !== null && rawPrice !== '' ? Number(rawPrice) : null;
  const priceDisplay = priceNum !== null && !isNaN(priceNum) ? `$${priceNum.toFixed(2)}` : null;

  const handlePress = () => {
    console.log(`[Products] Opening product: ${product.name} (${product.id})`);
    router.push(`/product/${product.id}`);
  };

<<<<<<< HEAD
  const handleFavorite = () => {
    console.log(`[Products] Toggling favorite for: ${product.name}, new state: ${!favorited}`);
    setFavorited(!favorited);
=======
  const handleHeart = () => {
    console.log(`[Products] Heart toggled for: ${product.name}, now: ${!hearted}`);
    setHearted(!hearted);
>>>>>>> origin/main
  };

  return (
    <AnimatedListItem index={index}>
      <AnimatedPressable onPress={handlePress} style={{ flex: 1 }}>
        <View
          style={{
            borderRadius: 20,
            overflow: 'hidden',
            flex: 1,
<<<<<<< HEAD
            // @ts-expect-error boxShadow is valid in RN new arch
            boxShadow: CARD_SHADOW,
          }}
        >
          {/* Image area */}
          <View style={{ height: 160, backgroundColor: COLORS.surfaceSecondary, alignItems: 'center', justifyContent: 'center' }}>
            {product.image_url ? (
              <Image
                source={resolveImageSource(product.image_url)}
                style={{ width: '100%', height: 160 }}
                contentFit="cover"
=======
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          }}
        >
          {/* Pastel image area */}
          <View
            style={{
              height: 160,
              backgroundColor: cardBg,
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {product.image_url ? (
              <Image
                source={resolveImageSource(product.image_url)}
                style={{ width: '80%', height: 130 }}
                contentFit="contain"
>>>>>>> origin/main
              />
            ) : (
              <Text style={{ fontSize: 60 }}>🧴</Text>
            )}
<<<<<<< HEAD
            {/* Heart button */}
            <TouchableOpacity
              onPress={handleFavorite}
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: 'rgba(255,255,255,0.9)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              activeOpacity={0.8}
            >
              <Heart
                size={16}
                color={favorited ? COLORS.primary : COLORS.textTertiary}
                fill={favorited ? COLORS.primary : 'transparent'}
              />
            </TouchableOpacity>
            {isAiResult && (
              <View style={{
                position: 'absolute',
                top: 8,
                left: 8,
                backgroundColor: COLORS.primary,
                borderRadius: 8,
                paddingHorizontal: 6,
                paddingVertical: 3,
              }}>
                <Text style={{ fontSize: 10, color: '#fff', fontFamily: 'Nunito_700Bold' }}>✨ AI</Text>
=======

            {/* Heart button */}
            <TouchableOpacity
              onPress={handleHeart}
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: 'rgba(255,255,255,0.85)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              activeOpacity={0.8}
            >
              <Heart
                size={16}
                color={hearted ? COLORS.primary : COLORS.textTertiary}
                fill={hearted ? COLORS.primary : 'transparent'}
              />
            </TouchableOpacity>

            {isAiResult && (
              <View
                style={{
                  position: 'absolute',
                  top: 10,
                  left: 10,
                  backgroundColor: COLORS.primary,
                  borderRadius: 8,
                  paddingHorizontal: 6,
                  paddingVertical: 3,
                }}
              >
                <Text style={{ fontSize: 10, color: '#fff', fontFamily: 'Nunito_700Bold' }}>
                  ✨ AI
                </Text>
>>>>>>> origin/main
              </View>
            )}
          </View>

          {/* Info */}
<<<<<<< HEAD
          <View style={{ padding: 12, gap: 4 }}>
            <View style={{
              backgroundColor: COLORS.primaryMuted,
              borderRadius: 6,
              paddingHorizontal: 8,
              paddingVertical: 2,
              alignSelf: 'flex-start',
            }}>
              <Text style={{ fontSize: 10, fontFamily: 'Nunito_700Bold', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {product.category ?? 'Skincare'}
              </Text>
            </View>
=======
          <View
            style={{
              backgroundColor: COLORS.surface,
              padding: 12,
              gap: 3,
            }}
          >
>>>>>>> origin/main
            <Text
              style={{
                fontSize: 13,
                fontFamily: 'Nunito_700Bold',
                color: COLORS.text,
                lineHeight: 18,
              }}
              numberOfLines={2}
            >
              {product.name}
            </Text>
            <Text
              style={{
                fontSize: 11,
                fontFamily: 'Nunito_500Medium',
                color: COLORS.textSecondary,
              }}
              numberOfLines={1}
            >
              {product.brand}
            </Text>
            {priceDisplay !== null && (
<<<<<<< HEAD
              <Text style={{ fontSize: 14, fontFamily: 'Nunito_700Bold', color: COLORS.primary, marginTop: 2 }}>
=======
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: 'Nunito_700Bold',
                  color: COLORS.primary,
                  marginTop: 2,
                }}
              >
>>>>>>> origin/main
                {priceDisplay}
              </Text>
            )}
          </View>
        </View>
      </AnimatedPressable>
    </AnimatedListItem>
  );
}

function SearchSkeletons() {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
      <View
        style={{
          backgroundColor: COLORS.primaryMuted,
          borderRadius: 12,
          padding: 14,
          marginBottom: 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Text style={{ fontSize: 16 }}>✨</Text>
        <Text
          style={{
            fontSize: 13,
            fontFamily: 'Nunito_500Medium',
            color: COLORS.primary,
            fontStyle: 'italic',
          }}
        >
          Finding products for you...
        </Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={{
              width: '47%',
              borderRadius: 20,
              overflow: 'hidden',
            }}
          >
            <SkeletonBox width="100%" height={160} borderRadius={0} />
            <View
              style={{
                backgroundColor: COLORS.surface,
                padding: 12,
                gap: 8,
              }}
            >
              <SkeletonBox width="80%" height={13} />
              <SkeletonBox width="50%" height={11} />
            </View>
          </View>
        ))}
      </View>
    </View>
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

  const [aiSearching, setAiSearching] = useState(false);
  const [aiResults, setAiResults] = useState<Product[] | null>(null);
  const [aiSummary, setAiSummary] = useState('');
  const [aiError, setAiError] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchProducts = useCallback(async (category: string) => {
    console.log(`[Products] Fetching products, category: ${category}`);
    try {
      const params = category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
      const url = `${BASE_URL}/api/products${params}`;
      console.log(`[Products] GET ${url}`);
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`${response.status}: ${text}`);
      }
      const data: Product[] = await response.json();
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
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchProducts(selectedCategory);
  }, [fetchProducts, selectedCategory]);

  const runAiSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setAiResults(null);
      setAiSummary('');
      setAiError('');
      return;
    }
    console.log(`[Products] AI search: "${query}"`);
    setAiSearching(true);
    setAiResults(null);
    setAiSummary('');
    setAiError('');
    try {
      const url = `${BASE_URL}/api/products/search`;
      console.log(`[Products] POST ${url} body: ${JSON.stringify({ query })}`);
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`${response.status}: ${text}`);
      }
      const data: SearchResult = await response.json();
      console.log(`[Products] AI search returned ${data.products?.length ?? 0} results`);
      setAiResults(data.products ?? []);
      setAiSummary(data.ai_summary ?? '');
    } catch (e: any) {
      console.error('[Products] AI search failed:', e.message);
      setAiError(e.message);
    } finally {
      setAiSearching(false);
    }
  }, []);

  const handleSearch = (text: string) => {
    console.log(`[Products] Search input changed: "${text}"`);
    setSearch(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!text.trim()) {
      setAiResults(null);
      setAiSummary('');
      setAiError('');
      setAiSearching(false);
      return;
    }
    debounceRef.current = setTimeout(() => {
      runAiSearch(text);
    }, 600);
  };

  const handleSearchSubmit = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    console.log(`[Products] Search submitted: "${search}"`);
    runAiSearch(search);
  };

  const onRefresh = () => {
    console.log('[Products] Refreshing products');
    setRefreshing(true);
    fetchProducts(selectedCategory);
  };

  const handleCategorySelect = (cat: string) => {
    console.log(`[Products] Selecting category: ${cat}`);
    setSelectedCategory(cat);
  };

  const isSearchMode = search.trim().length > 0;
  const displayProducts = isSearchMode ? (aiResults ?? []) : products;
  const showSkeletons = loading && !isSearchMode;
  const showAiSkeletons = isSearchMode && aiSearching;
  const showError = !loading && !isSearchMode && !!error;
  const showAiError = isSearchMode && !aiSearching && !!aiError;
  const showEmpty =
    !showSkeletons &&
    !showAiSkeletons &&
    !showError &&
    !showAiError &&
    displayProducts.length === 0 &&
    (!isSearchMode || aiResults !== null);
  const showGrid = !showSkeletons && !showAiSkeletons && !showError && displayProducts.length > 0;

  const emptySearchText = `No products found for "${search}"`;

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
        <View
          style={{
            backgroundColor: COLORS.background,
            paddingTop: insets.top + 20,
            paddingHorizontal: 20,
            paddingBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 26,
              fontFamily: 'Nunito_800ExtraBold',
              color: COLORS.text,
              letterSpacing: -0.5,
              marginBottom: 14,
            }}
          >
            Products
          </Text>

          {/* Search bar — pill shape */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: COLORS.surface,
<<<<<<< HEAD
              borderRadius: 24,
              paddingHorizontal: 16,
              height: 48,
              borderWidth: 1.5,
              borderColor: isSearchMode ? COLORS.primary : COLORS.border,
              marginBottom: 14,
              gap: 10,
              // @ts-expect-error boxShadow is valid in RN new arch
              boxShadow: CARD_SHADOW,
=======
              borderRadius: 16,
              paddingHorizontal: 14,
              height: 48,
              borderWidth: 1,
              borderColor: isSearchMode ? COLORS.primary : COLORS.border,
              marginBottom: 14,
              gap: 10,
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
>>>>>>> origin/main
            }}
          >
            <Search size={18} color={isSearchMode ? COLORS.primary : COLORS.textTertiary} />
            <TextInput
              value={search}
              onChangeText={handleSearch}
              onSubmitEditing={handleSearchSubmit}
              returnKeyType="search"
              placeholder="Ask anything... e.g. 'good for dry skin'"
              placeholderTextColor={COLORS.textTertiary}
              style={{
                flex: 1,
                fontSize: 15,
                fontFamily: 'Nunito_400Regular',
                color: COLORS.text,
              }}
            />
<<<<<<< HEAD
            <View style={{
              backgroundColor: isSearchMode ? COLORS.primary : COLORS.primaryMuted,
              borderRadius: 8,
              paddingHorizontal: 7,
              paddingVertical: 3,
            }}>
              <Text style={{ fontSize: 11, fontFamily: 'Nunito_700Bold', color: isSearchMode ? '#fff' : COLORS.primary }}>
=======
            <View
              style={{
                backgroundColor: isSearchMode ? COLORS.primary : COLORS.primaryMuted,
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 3,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontFamily: 'Nunito_700Bold',
                  color: isSearchMode ? '#fff' : COLORS.primary,
                }}
              >
>>>>>>> origin/main
                ✨ AI
              </Text>
            </View>
          </View>

          {/* Category chips */}
          {!isSearchMode && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {CATEGORIES.map((cat) => (
                <CategoryChip
                  key={cat}
                  cat={cat}
                  isActive={selectedCategory === cat}
                  onPress={() => handleCategorySelect(cat)}
                />
              ))}
            </ScrollView>
          )}
        </View>

        {/* AI searching skeletons */}
        {showAiSkeletons && <SearchSkeletons />}

        {/* Loading skeletons */}
        {showSkeletons && (
          <View style={{ paddingHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <View
                key={i}
                style={{ width: '47%', borderRadius: 20, overflow: 'hidden' }}
              >
                <SkeletonBox
                  width="100%"
                  height={160}
                  borderRadius={0}
                />
                <View
                  style={{
                    backgroundColor: COLORS.surface,
                    padding: 12,
                    gap: 8,
                  }}
                >
                  <SkeletonBox width="80%" height={13} />
                  <SkeletonBox width="50%" height={11} />
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Error state */}
        {showError && (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Text style={{ fontSize: 32, marginBottom: 12 }}>😕</Text>
            <Text
              style={{
                fontSize: 16,
                fontFamily: 'Nunito_700Bold',
                color: COLORS.text,
                marginBottom: 6,
              }}
            >
              Couldn't load products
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
            <AnimatedPressable
              onPress={() => {
                console.log('[Products] Retry tapped');
                fetchProducts(selectedCategory);
              }}
            >
              <View
                style={{
                  backgroundColor: COLORS.primaryMuted,
                  borderRadius: 10,
                  paddingHorizontal: 20,
                  paddingVertical: 10,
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
        )}

        {/* AI search error */}
        {showAiError && (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Text style={{ fontSize: 32, marginBottom: 12 }}>✨</Text>
            <Text
              style={{
                fontSize: 16,
                fontFamily: 'Nunito_700Bold',
                color: COLORS.text,
                marginBottom: 6,
              }}
            >
              Search unavailable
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
              Try again in a moment
            </Text>
            <AnimatedPressable
              onPress={() => {
                console.log('[Products] AI search retry tapped');
                runAiSearch(search);
              }}
            >
              <View
                style={{
                  backgroundColor: COLORS.primaryMuted,
                  borderRadius: 10,
                  paddingHorizontal: 20,
                  paddingVertical: 10,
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
        )}

        {/* Empty state */}
        {showEmpty && (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 22,
                backgroundColor: COLORS.primaryMuted,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Text style={{ fontSize: 36 }}>🔍</Text>
            </View>
            <Text
              style={{
                fontSize: 17,
                fontFamily: 'Nunito_700Bold',
                color: COLORS.text,
                marginBottom: 8,
              }}
            >
              {isSearchMode ? emptySearchText : 'No products found'}
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontFamily: 'Nunito_400Regular',
                color: COLORS.textSecondary,
                textAlign: 'center',
              }}
            >
              {isSearchMode
                ? 'Try different keywords or browse all products'
                : 'Try a different category'}
            </Text>
          </View>
        )}

        {/* AI summary card */}
        {isSearchMode && !aiSearching && aiSummary.length > 0 && aiResults && aiResults.length > 0 && (
          <View style={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 4 }}>
            <View
              style={{
                backgroundColor: COLORS.primaryMuted,
                borderRadius: 16,
                padding: 14,
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: 10,
              }}
            >
              <Text style={{ fontSize: 18, lineHeight: 22 }}>✨</Text>
              <Text
                style={{
                  flex: 1,
                  fontSize: 13,
                  fontFamily: 'Nunito_500Medium',
                  color: COLORS.primary,
                  fontStyle: 'italic',
                  lineHeight: 20,
                }}
              >
                {aiSummary}
              </Text>
            </View>
          </View>
        )}

        {/* Product grid */}
        {showGrid && (
          <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {displayProducts.map((product, index) => (
                <View key={product.id} style={{ width: '47%' }}>
                  <ProductCard product={product} index={index} isAiResult={isSearchMode} />
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
