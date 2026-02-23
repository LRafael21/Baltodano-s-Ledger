import { Platform } from 'react-native';

export type ColorPalette = {
  primary: string;
  primaryLight: string;
  primaryMuted: string;
  accent: string;
  accentHover: string;
  orange: string;
  orangeLight: string;
  blue: string;
  blueMuted: string;
  success: string;
  successLight: string;
  danger: string;
  dangerLight: string;
  warning: string;
  surface: string;
  surfaceElevated: string;
  background: string;
  backgroundDark: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textOnPrimary: string;
  border: string;
  borderLight: string;
};


export const lightPalette: ColorPalette = {
  primary: '#E07A5F',
  primaryLight: '#E89B87',
  primaryMuted: '#C46950',
  accent: '#E07A5F',
  accentHover: '#C46950',
  orange: '#E07A5F',
  orangeLight: '#E89B87',
  blue: '#81B29A',
  blueMuted: '#A8D5BA',
  success: '#3D8B6E',
  successLight: '#D4EDE1',
  danger: '#E63946',
  dangerLight: '#FADBDD',
  warning: '#F4A261',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  background: '#FAF8F6',
  backgroundDark: '#F0EDEA',
  text: '#2D2A26',
  textSecondary: '#5C5752',
  textMuted: '#8E8780',
  textOnPrimary: '#FFFFFF',
  border: '#E8E4E0',
  borderLight: '#F2EFEC',
};


export const darkPalette: ColorPalette = {
  primary: '#E07A5F',
  primaryLight: '#E89B87',
  primaryMuted: '#C46950',
  accent: '#E07A5F',
  accentHover: '#E89B87',
  orange: '#E07A5F',
  orangeLight: '#E89B87',
  blue: '#81B29A',
  blueMuted: '#A8D5BA',
  success: '#52B788',
  successLight: '#1B4332',
  danger: '#F08080',
  dangerLight: '#4A1C1C',
  warning: '#F4A261',
  surface: '#1E1D1B',
  surfaceElevated: '#272523',
  background: '#141312',
  backgroundDark: '#0D0C0C',
  text: '#F5F3F0',
  textSecondary: '#B8B3AD',
  textMuted: '#7A756E',
  textOnPrimary: '#FFFFFF',
  border: '#2D2A26',
  borderLight: '#252320',
};


export const colors = lightPalette;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  section: 32,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const typography = {
  hero: { fontSize: 28, fontWeight: '700' as const },
  h1: { fontSize: 22, fontWeight: '700' as const },
  h2: { fontSize: 18, fontWeight: '600' as const },
  h3: { fontSize: 16, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodySmall: { fontSize: 13, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '400' as const },
  label: { fontSize: 13, fontWeight: '500' as const },
  button: { fontSize: 16, fontWeight: '600' as const },
  amount: { fontSize: 24, fontWeight: '700' as const },
  amountSmall: { fontSize: 18, fontWeight: '700' as const },
} as const;

export const cardShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
  android: { elevation: 3 },
  default: {} as object,
});

export const getCardShadow = (shadowColor: string) =>
  Platform.select({
    ios: {
      shadowColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
    },
    android: { elevation: 3 },
    default: {} as object,
  });

export const getCardShadowStrong = (shadowColor: string) =>
  Platform.select({
    ios: {
      shadowColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 12,
    },
    android: { elevation: 6 },
    default: {} as object,
  });
