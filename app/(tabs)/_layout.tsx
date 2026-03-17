import React from 'react';
import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Home, ShoppingBag, Heart, User } from 'lucide-react-native';
import { COLORS } from '@/constants/Colors';

const TABS = [
  {
    name: '(home)',
    route: '/(tabs)/(home)',
    label: 'Home',
    Icon: Home,
  },
  {
    name: '(products)',
    route: '/(tabs)/(products)',
    label: 'Products',
    Icon: ShoppingBag,
  },
  {
    name: '(journal)',
    route: '/(tabs)/(journal)',
    label: 'Journal',
    Icon: Heart,
  },
];

function SkincareTabBar() {
  const router = useRouter();
  const pathname = usePathname();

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
        backgroundColor: COLORS.surface,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
      }}
    >
<<<<<<< HEAD
      <View
        style={{
          marginBottom: 16,
          borderRadius: 32,
          overflow: 'hidden',
          width: tabBarWidth,
          boxShadow: '0 4px 24px rgba(240,123,90,0.16)',
          borderWidth: 1.5,
          borderColor: 'rgba(255,255,255,0.9)',
        }}
      >
        <BlurView
          intensity={75}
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
=======
      <View style={{ flexDirection: 'row', paddingVertical: 8 }}>
        {TABS.map((tab, index) => {
          const isActive = currentIndex === index;
          const { Icon } = tab;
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
                paddingVertical: 6,
                gap: 4,
              }}
              activeOpacity={0.7}
            >
              <Icon
                size={22}
                color={isActive ? COLORS.primary : COLORS.textTertiary}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <Text
>>>>>>> origin/main
                style={{
                  fontSize: 10,
                  fontFamily: isActive ? 'Nunito_700Bold' : 'Nunito_500Medium',
                  color: isActive ? COLORS.primary : COLORS.textTertiary,
                }}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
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
