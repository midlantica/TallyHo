/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography'

export default {
  content: [
    './app/components/**/*.{vue,js,jsx,mjs,ts,tsx}',
    './app/layouts/**/*.{vue,js,jsx,mjs,ts,tsx}',
    './app/pages/**/*.{vue,js,jsx,mjs,ts,tsx}',
    './app/plugins/**/*.{js,ts,mjs}',
    './app/composables/**/*.{js,ts,mjs}',
    './app/utils/**/*.{js,ts,mjs}',
    './app/app.{vue,js,jsx,mjs,ts,tsx}',
    // Removed: './app/content/**/*.{md,mdx}', (not needed for Tailwind scanning)
  ],
  theme: {
    extend: {
      fontWeight: {
        100: 100,
        200: 200,
        300: 300,
        400: 400,
        500: 500,
      },
      boxShadow: {
        // Frequently used custom shadows
        modal: '0 6px 10px -3px black',
        'share-shelf': '0 8px 12px -6px black',
        'inset-card': 'inset 0 0 12px 0 var(--color-shadow-inset, oklch(10% 0.06 240))',
      },
      fontFamily: {
        helvetica: ['Helvetica', 'Arial', 'sans-serif'],
        sans: ['BioRhyme', 'Georgia', 'serif'],
        body: ['Laila', 'Georgia', 'serif'],
        mono: ['Fira Code', 'ui-monospace', 'SFMono-Regular'],
      },
      screens: {
        xs: '320px',
        // => @media (min-width: 320px) { ... }
        meme2: '460px',
        // Custom: keep meme rows 2-up until below 460px
      },
      colors: {
        // Semantic theme tokens — respond to dark/light theme switching
        theme: {
          base: 'var(--color-bg-base)',
          surface: 'var(--color-bg-surface)',
          elevated: 'var(--color-bg-elevated)',
          header: 'var(--color-bg-header)',
          input: 'var(--color-bg-input)',
          overlay: 'var(--color-bg-overlay)',
          accent: 'var(--color-accent)',
          'accent-hover': 'var(--color-accent-hover)',
          'accent-light': 'var(--color-accent-light)',
          body: 'var(--color-text-body)',
          heading: 'var(--color-text-heading)',
          muted: 'var(--color-text-muted)',
          subtle: 'var(--color-text-subtle)',
          disabled: 'var(--color-text-disabled)',
          icon: 'var(--color-text-icon)',
          border: 'var(--color-border)',
          'border-subtle': 'var(--color-border-subtle)',
          'border-hover': 'var(--color-border-hover)',
        },
        // British Union Flag — three named scales
        // union-blue: navy scale, 900 = exact flag spec #012169
        'union-blue': {
          50:  'oklch(95% 0.02 255)',
          100: 'oklch(88% 0.04 255)',
          200: 'oklch(76% 0.07 255)',
          300: 'oklch(63% 0.1 255)',
          400: 'oklch(51% 0.12 255)',
          500: 'oklch(41% 0.13 255)',
          600: 'oklch(32% 0.13 255)',
          700: 'oklch(25% 0.12 255)',
          800: 'oklch(17% 0.1 255)',
          900: 'oklch(18% 0.14 264)', /* exact flag spec #012169 */
          950: 'oklch(9% 0.09 264)',
        },
        // union-red: crimson scale, 500 = exact flag spec #CF142B
        'union-red': {
          50:  'oklch(97% 0.01 15)',
          100: 'oklch(92% 0.04 15)',
          200: 'oklch(83% 0.08 15)',
          300: 'oklch(72% 0.14 15)',
          400: 'oklch(61% 0.18 15)',
          500: 'oklch(43% 0.19 22)', /* exact flag spec #CF142B */
          600: 'oklch(35% 0.17 22)',
          700: 'oklch(27% 0.14 22)',
          800: 'oklch(20% 0.1 22)',
          900: 'oklch(13% 0.07 22)',
          950: 'oklch(7% 0.04 22)',
        },
        // powder-blue: aerogramme paper scale — light sky blue tones
        // 400 = #9ab6e6 (target card background colour)
        'powder-blue': {
          50:  'oklch(97% 0.01 240)',
          100: 'oklch(93% 0.03 240)',
          200: 'oklch(87% 0.05 240)',
          300: 'oklch(81% 0.07 240)',
          400: 'oklch(75% 0.08 240)', /* aerogramme paper — card bg */
          500: 'oklch(66% 0.1 240)',
          600: 'oklch(57% 0.12 240)',
          700: 'oklch(47% 0.12 240)',
          800: 'oklch(37% 0.1 240)',
          900: 'oklch(27% 0.08 240)',
          950: 'oklch(17% 0.06 240)',
        },
        // union-white: greyscale (white → black), 0 = pure white
        'union-white': {
          0:   'oklch(100% 0 0)',
          50:  'oklch(97% 0 0)',
          100: 'oklch(94% 0 0)',
          200: 'oklch(88% 0 0)',
          300: 'oklch(79% 0 0)',
          400: 'oklch(68% 0 0)',
          500: 'oklch(56% 0 0)',
          600: 'oklch(44% 0 0)',
          700: 'oklch(30% 0 0)',
          800: 'oklch(19% 0 0)',
          900: 'oklch(12% 0 0)',
          950: 'oklch(7% 0 0)',
        },
      },
    },
  },
  plugins: [
    typography,
    function ({ addComponents }) {
      addComponents({
        '.card': {
          'background-color': 'var(--color-bg-surface)',
          'border-color': 'var(--color-border)',
          '@apply shadow-xl border rounded-md': {},
        },
      })
    },
  ],
}
