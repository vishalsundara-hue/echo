/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#FFFFFF',
        surface: '#F8FAFC',
        border: '#E5E7EB',
        ink: {
          primary: '#111827',
          secondary: '#64748B',
        },
        accent: {
          primary: '#2563EB',
          secondary: '#6366F1',
        },
        status: {
          success: '#16A34A',
          warning: '#D97706',
          critical: '#DC2626',
        },
      },
      boxShadow: {
        xs: '0 1px 2px rgba(17, 24, 39, 0.04)',
        sm: '0 1px 3px rgba(17, 24, 39, 0.06), 0 1px 2px rgba(17, 24, 39, 0.04)',
      },
    },
  },
  plugins: [],
};
