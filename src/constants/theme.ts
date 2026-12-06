/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#17181B',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    surface: '#FFFFFF',
    surfaceSecondary: '#F5F6F8',
    surfaceTertiary: '#EEF0F4',
    input: '#F2F3F6',
    border: '#E3E6EB',
    accent: '#1578E8',
    accentSubtle: '#E7F1FF',
    success: '#188A58',
    successSubtle: '#E5F5EE',
    successBackground: '#188A58',
    danger: '#D74452',
    dangerSubtle: '#FCEAEC',
    dangerBackground: '#C83D4A',
    progressTrack: '#D9DDE3',
    progressForeground: '#4385F5',
  },
  dark: {
    text: '#F5F7FA',
    background: '#101216',
    backgroundElement: '#1B1E23',
    backgroundSelected: '#2A2F37',
    textSecondary: '#A8AFB9',
    surface: '#191C21',
    surfaceSecondary: '#22262D',
    surfaceTertiary: '#2A2F37',
    input: '#252A31',
    border: '#383E47',
    accent: '#83BAFF',
    accentSubtle: '#1A3553',
    success: '#4BD18E',
    successSubtle: '#163B2D',
    successBackground: '#176747',
    danger: '#FF7C86',
    dangerSubtle: '#402328',
    dangerBackground: '#9F303B',
    progressTrack: '#3A404A',
    progressForeground: '#83BAFF',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
