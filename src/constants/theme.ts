export const theme = {
  colors: {
    background: '#FAF9F6',
    card: '#FFFFFF',
    accent: '#f97316',
    accentGradient: ['#fb923c', '#f43f5e'],
    text: '#111827',
    textSecondary: '#6B7280',
    border: '#F3F4F6',
    error: '#EF4444',
    success: '#10B981',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.06,
      shadowRadius: 30,
      elevation: 8,
    },
  },
};

export const platforms = {
  instagram: [
    { name: 'Square', ratio: 1, dimensions: '1080x1080', icon: 'instagram' },
    { name: 'Portrait', ratio: 4/5, dimensions: '1080x1350', icon: 'instagram' },
    { name: 'Story', ratio: 9/16, dimensions: '1080x1920', icon: 'instagram' },
  ],
  twitter: [
    { name: 'Standard', ratio: 16/9, dimensions: '1200x675', icon: 'twitter' },
    { name: 'Card', ratio: 2/1, dimensions: '1200x600', icon: 'twitter' },
  ],
  linkedin: [
    { name: 'Feed', ratio: 1.91/1, dimensions: '1200x627', icon: 'linkedin' },
    { name: 'Portrait', ratio: 1, dimensions: '1080x1080', icon: 'linkedin' },
  ],
};
