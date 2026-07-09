export const lightColors = {
  bg: '#F5F3EF',
  card: '#FFFFFF',
  tealDark: '#1A6B5A',
  tealMid: '#2D8B75',
  tealLight: '#7EC8B8',
  tealFaint: '#E8F0ED',
  textPrimary: '#1A6B5A',
  textDark: '#1A1A1A',
  textSecondary: '#4A7A6D',
  textMuted: '#8A9E97',
  tabIcon: '#5A8A7A',
  border: '#E5E2DC',
  divider: '#F0EDE8',
  errorRed: '#CC3333',
  white: '#FFFFFF',
  tabBar: '#FFFFFF',
  tabBorder: '#E8E5DF',
  inputBg: '#FAFAF8',
  dropdownBg: '#F0EDE6',
  dropdownMenuBg: '#FFFFFF',
  shadow: '#000000',
};

export const darkColors = {
  bg: '#0F1A18',
  card: '#1A2825',
  tealDark: '#4DBFA0',
  tealMid: '#3DA888',
  tealLight: '#5ABFAA',
  tealFaint: '#1A3330',
  textPrimary: '#4DBFA0',
  textDark: '#E8E4DC',
  textSecondary: '#8ECFC2',
  textMuted: '#6A8A82',
  tabIcon: '#5A8A7A',
  border: '#2A4038',
  divider: '#1E3330',
  errorRed: '#FF6B6B',
  white: '#E8E4DC',
  tabBar: '#111E1C',
  tabBorder: '#1E3330',
  inputBg: '#152420',
  dropdownBg: '#1E302C',
  dropdownMenuBg: '#1A2825',
  shadow: '#000000',
};

// Screen-specific background variations - subtle tonal shifts
export const screenBackgrounds = {
  light: {
    home: '#F5F3EF', // Warm off-white with soft green tint
    renewals: '#F2F0EC', // Neutral light gray
    profile: '#F0EFEA', // Light gray-green surface
    settings: '#F5F3EF', // Warm ivory
    addSubscription: '#F9F7F4', // Soft cream
    landing: '#F5F3EF',
    login: '#F5F3EF',
    signup: '#F5F3EF',
  },
  dark: {
    home: '#0F1A18',
    renewals: '#111E1A',
    profile: '#12201D',
    settings: '#0F1A18',
    addSubscription: '#101D1A',
    landing: '#0F1A18',
    login: '#0F1A18',
    signup: '#0F1A18',
  },
};

// Status colors for urgency - clear visual hierarchy
export const statusColors = {
  overdue: '#CC3333', // Red - immediate attention
  warning: '#D97706', // Orange - upcoming soon
  safe: '#1A6B5A', // Green - all good
};

export type AppColors = typeof lightColors;

// Spacing system - 8px grid for visual rhythm
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

// Radius system - consistent corner rounding
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
};

// Typography scale - clear hierarchy
export const typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '700' as const, letterSpacing: -0.5 },
  h1: { fontSize: 28, lineHeight: 36, fontWeight: '700' as const, letterSpacing: -0.5 },
  h2: { fontSize: 22, lineHeight: 30, fontWeight: '600' as const, letterSpacing: -0.3 },
  h3: { fontSize: 18, lineHeight: 26, fontWeight: '600' as const, letterSpacing: -0.2 },
  title: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const, letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const, letterSpacing: 0.1 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const, letterSpacing: 0.2 },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const, letterSpacing: 0.2 },
  small: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const, letterSpacing: 0.2 },
};

// Animation durations
export const animation = {
  quick: 150,
  standard: 200,
  slow: 220,
};

// Default export for backwards compat
export const colors = lightColors;
export const theme = { colors: lightColors, spacing, radius, typography, animation };
export type Theme = typeof theme;