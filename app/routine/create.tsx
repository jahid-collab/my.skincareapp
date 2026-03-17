import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/Colors';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { authenticatedPost } from '@/utils/api';
import * as Haptics from 'expo-haptics';
import { X } from 'lucide-react-native';

type TimeOfDay = 'morning' | 'evening' | 'both';

const TIME_OPTIONS: { key: TimeOfDay; label: string; emoji: string; color: string; bg: string }[] = [
  { key: 'morning', label: 'Morning', emoji: '☀️', color: '#F4A261', bg: '#FFF8E7' },
  { key: 'evening', label: 'Evening', emoji: '🌙', color: '#9B72CF', bg: '#F0EBF8' },
  { key: 'both', label: 'Both', emoji: '✨', color: COLORS.primary, bg: COLORS.primaryMuted },
];

export default function CreateRoutineScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Please enter a routine name');
      return;
    }
    setError('');
    setLoading(true);
    console.log(`[CreateRoutine] Creating routine: ${name}, time: ${timeOfDay}`);
    try {
      const created = await authenticatedPost('/api/routines', {
        name: name.trim(),
        time_of_day: timeOfDay,
      });
      console.log('[CreateRoutine] Routine created successfully');
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.dismiss();
    } catch (e: any) {
      console.error('[CreateRoutine] Failed to create routine:', e.message);
      setError(e.message || 'Failed to create routine. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    console.log('[CreateRoutine] Closing create routine sheet');
    router.dismiss();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1, backgroundColor: COLORS.background }}
    >
      <ScrollView
        contentContainerStyle={{
          paddingTop: 24,
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 32,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
          <View>
            <Text style={{ fontSize: 22, fontFamily: 'Nunito_800ExtraBold', color: COLORS.text, letterSpacing: -0.3 }}>
              New routine
            </Text>
            <Text style={{ fontSize: 14, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, marginTop: 2 }}>
              Build your perfect skincare routine
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleClose}
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.surfaceSecondary, alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Name input */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: COLORS.textSecondary, marginBottom: 8 }}>
            Routine name
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Morning Glow Routine"
            placeholderTextColor={COLORS.textTertiary}
            autoFocus
            style={{
              backgroundColor: COLORS.surface,
              borderRadius: 14,
              height: 52,
              paddingHorizontal: 16,
              fontSize: 16,
              fontFamily: 'Nunito_500Medium',
              color: COLORS.text,
              borderWidth: 1.5,
              borderColor: COLORS.border,
            }}
          />
        </View>

        {/* Time of day */}
        <View style={{ marginBottom: 32 }}>
          <Text style={{ fontSize: 13, fontFamily: 'Nunito_600SemiBold', color: COLORS.textSecondary, marginBottom: 12 }}>
            When do you do this routine?
          </Text>
          <View style={{ gap: 10 }}>
            {TIME_OPTIONS.map((opt) => {
              const isSelected = timeOfDay === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => {
                    console.log(`[CreateRoutine] Selected time of day: ${opt.key}`);
                    setTimeOfDay(opt.key);
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    padding: 16,
                    borderRadius: 16,
                    backgroundColor: isSelected ? opt.bg : COLORS.surface,
                    borderWidth: 1.5,
                    borderColor: isSelected ? opt.color : COLORS.border,
                  }}
                  activeOpacity={0.8}
                >
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: isSelected ? opt.color + '20' : COLORS.surfaceSecondary,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 22 }}>{opt.emoji}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontFamily: 'Nunito_700Bold', color: isSelected ? opt.color : COLORS.text }}>
                      {opt.label}
                    </Text>
                    <Text style={{ fontSize: 12, fontFamily: 'Nunito_400Regular', color: COLORS.textSecondary, marginTop: 2 }}>
                      {opt.key === 'morning' ? 'Start your day with a fresh face' : opt.key === 'evening' ? 'Wind down and repair overnight' : 'Use both morning and evening'}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      borderWidth: 2,
                      borderColor: isSelected ? opt.color : COLORS.border,
                      backgroundColor: isSelected ? opt.color : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' }} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Error */}
        {error ? (
          <View style={{ backgroundColor: '#FFF5F5', borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(229,62,62,0.2)' }}>
            <Text style={{ fontSize: 14, fontFamily: 'Nunito_500Medium', color: COLORS.danger, textAlign: 'center' }}>
              {error}
            </Text>
          </View>
        ) : null}

        {/* Save button */}
        <AnimatedPressable onPress={handleCreate} disabled={loading || !name.trim()}>
          <View
            style={{
              backgroundColor: name.trim() ? COLORS.primary : COLORS.textTertiary,
              borderRadius: 16,
              height: 54,
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: name.trim() ? '0 4px 16px rgba(232,116,138,0.35)' : undefined,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ fontSize: 17, fontFamily: 'Nunito_700Bold', color: '#fff' }}>
                Create routine
              </Text>
            )}
          </View>
        </AnimatedPressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
