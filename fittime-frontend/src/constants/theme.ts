// Дизайн-токени FitTime: енергійна спортивна палітра
// (темне тло + лаймовий акцент) замість типового синього UI.
export const colors = {
  background: '#101317',
  surface: '#191D23',
  surfaceAlt: '#20252C',
  border: '#2A303A',
  textPrimary: '#F5F7FA',
  textSecondary: '#9AA3AF',
  accent: '#C6FF3D',
  accentMuted: '#8FBF2C',
  danger: '#FF6B6B',
  success: '#4ADE80',
  warning: '#FBBF24',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: colors.textPrimary },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.textPrimary },
  body: { fontSize: 15, fontWeight: '400' as const, color: colors.textPrimary },
  caption: { fontSize: 13, fontWeight: '400' as const, color: colors.textSecondary },
  button: { fontSize: 16, fontWeight: '700' as const },
};
