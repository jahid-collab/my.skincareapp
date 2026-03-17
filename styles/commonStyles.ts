import { StyleSheet } from 'react-native';
import { COLORS, CARD_SHADOW } from '@/constants/Colors';

export const commonStyles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.background,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 800,
    width: '100%',
  },
  title: {
    fontSize: 22,
    fontFamily: 'Nunito_700Bold',
    letterSpacing: -0.3,
    color: COLORS.text,
    marginBottom: 8,
  },
  text: {
    fontSize: 15,
    fontFamily: 'Nunito_400Regular',
    color: COLORS.textSecondary,
    marginBottom: 8,
    lineHeight: 22,
  },
  section: {
    width: '100%',
    paddingHorizontal: 20,
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    width: '100%',
    // @ts-expect-error boxShadow is valid in RN new arch
    boxShadow: CARD_SHADOW,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 52,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    // @ts-expect-error boxShadow is valid in RN new arch
    boxShadow: '0 4px 16px rgba(240, 123, 90, 0.3)',
  },
  primaryButtonText: {
    fontSize: 17,
    fontFamily: 'Nunito_700Bold',
    color: '#fff',
  },
  sectionHeading: {
    fontSize: 17,
    fontFamily: 'Nunito_700Bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  caption: {
    fontSize: 13,
    fontFamily: 'Nunito_500Medium',
    color: COLORS.textSecondary,
  },
  badge: {
    backgroundColor: COLORS.primaryMuted,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: 'Nunito_700Bold',
    color: COLORS.primary,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
});

// Legacy export for any files that still import `colors`
export const colors = {
  primary: COLORS.primary,
  secondary: COLORS.primaryMuted,
  accent: COLORS.accent,
  background: COLORS.background,
  backgroundAlt: COLORS.surface,
  text: COLORS.text,
  grey: COLORS.textTertiary,
  card: COLORS.surface,
};

export const buttonStyles = StyleSheet.create({
  instructionsButton: {
    backgroundColor: COLORS.primary,
    alignSelf: 'center',
    width: '100%',
  },
  backButton: {
    backgroundColor: COLORS.surfaceSecondary,
    alignSelf: 'center',
    width: '100%',
  },
});
