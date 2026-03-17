import React from 'react';
import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/IconSymbol';
import { COLORS } from '@/constants/Colors';

const TABS = [
  {
    name: '(home)',
    route: '/(tabs)/(home)',
    label: 'Routine',
    ios_icon: 'sparkles',
    android_icon: 'auto_awesome' as const,
  },
  {
    name: '(products)',
    route: '/(tabs)/(products)',
    label: 'Products',
    ios_icon: 'bag',
    android_icon: 'shopping_bag' as const,
  },
  {
    name: '(journal)',
    route: '/(tabs)/(journal)',
    label: 'Journal',
    ios_icon: 'heart.text.square',
    android_icon: 'favorite' as const,
  },
];

function SkincareTabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const tabBarWidth = Math.min(width - 48, 360);

  const activeIndex = TABS.findIndex((t) => {
    const seg = t.name.replace(/[()]/g, '');
    return pathname.includes(seg);
  });
  const currentIndex = activeIndex >= 0 ? activeIndex : 0;

  return (
    <SafeAreaView
      edges={['bottom']}
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 100,
      }}
    >
      <View
        style={{
          marginBottom: 16,
          borderRadius: 32,
          overflow: 'hidden',
          width: tabBarWidth,
          boxShadow: '0 4px 24px rgba(232,116,138,0.18)',
          borderWidth: 1.5,
          borderColor: 'rgba(255,255,255,0.9)',
        }}
      >
        <BlurView
          intensity={70}
          tint="light"
          style={{ flexDirection: 'row', paddingHorizontal: 6, paddingVertical: 6 }}
        >
          {TABS.map((tab, index) => {
            const isActive = currentIndex === index;
            return (
              <TouchableOpacity
                key={tab.name}
                onPress={() => {
                  console.log(`[Tab] Navigating to ${tab.label}`);
                  router.push(tab.route as any);
                }}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 9,
                  borderRadius: 26,
                  backgroundColor: isActive ? COLORS.primary : 'transparent',
                  gap: 3,
                }}
                activeOpacity={0.8}
              >
                <IconSymbol
                  android_material_icon_name={tab.android_icon}
                  ios_icon_name={tab.ios_icon}
                  size={22}
                  color={isActive ? '#fff' : COLORS.textTertiary}
                />
                <Text
                  style={{
                    fontSize: 10,
                    fontFamily: isActive ? 'Nunito_700Bold' : 'Nunito_500Medium',
                    color: isActive ? '#fff' : COLORS.textTertiary,
                  }}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </BlurView>
      </View>
    </SafeAreaView>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={() => <SkincareTabBar />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="(home)" />
      <Tabs.Screen name="(products)" />
      <Tabs.Screen name="(journal)" />
    </Tabs>
  );
}
