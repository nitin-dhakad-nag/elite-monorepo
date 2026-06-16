// Expo config evaluation can import JS, but not TS dependencies.
// Keep the raw brand data here so both app.config.ts and runtime TS can consume it.

const theme = {
  colors: {
    primary: '#1E40AF',
    secondary: '#F59E0B',
    background: '#FFFFFF',
    surface: '#F8F9FB',
    text: '#111111',
    textMuted: '#6B7280',
    border: '#E5E7EB',
    error: '#DC2626',
    success: '#16A34A'
  },
  spacing: { xs: 4, s: 8, m: 16, l: 24, xl: 32, xxl: 48 },
  borderRadii: { s: 4, m: 8, l: 16, full: 9999 },
  textVariants: {
    display: { fontSize: 36, lineHeight: 44, fontWeight: '700' },
    header: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
    subheader: { fontSize: 18, lineHeight: 26, fontWeight: '600' },
    body: { fontSize: 14, lineHeight: 22 },
    caption: { fontSize: 12, lineHeight: 18 },
    button: { fontSize: 14, lineHeight: 20, fontWeight: '600' }
  }
};

const config = {
  appName: 'Client A',
  apiBaseUrl: 'https://clienta.api.example.com',
  tenantId: 'client-a',
  features: {
    loyaltyProgram: true,
    chatSupport: false,
    referralFlow: true
  }
};

module.exports = { theme, config };

