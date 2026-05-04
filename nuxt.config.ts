// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

const vueMcpPlugin =
  process.env.NUXT_VUE_MCP === '1'
    ? (await import('vite-plugin-vue-mcp')).VueMcp({
        appendTo: 'nuxt/dist/app/entry.js',
      })
    : null

export default defineNuxtConfig({
  compatibilityDate: '2025-06-27',
  components: true,
  devtools: {
    enabled: false,
    timeline: {
      enabled: true,
    },
  },
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxtjs/mdc',
    '@nuxtjs/sitemap',
    './modules/hide-system-files',
    // Only load @netlify/nuxt in production builds — it crashes the dev server
    // by trying to connect to Netlify's edge functions runtime (ECONNREFUSED)
    ...(process.env.NODE_ENV === 'production' ? ['@netlify/nuxt'] : []),
  ],
  // @nuxt/fonts — expand default weight range to include thin (100) and light (300)
  // Default is "400 700" which misses the lighter weights we use throughout the site
  // @ts-ignore - @nuxt/fonts augments NuxtConfig at runtime
  fonts: {
    defaults: {
      weights: [100, 200, 300, 400, 500],
    },
    families: [
      {
        name: 'Barlow Condensed',
        provider: 'google',
        global: true,
        weights: [100, 200, 300, 400, 500],
      },
    ],
  },
  // @nuxt/image — automatic optimization, lazy loading, responsive sizes
  // @ts-ignore - @nuxt/image augments NuxtConfig at runtime
  image: {
    // Use Netlify's built-in image CDN in production; fall back to default (ipx) in dev
    provider: process.env.NODE_ENV === 'production' ? 'netlify' : 'ipx',
    // Quality default for optimized images
    quality: 80,
    // Common screen breakpoints for responsive srcset
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      '2xl': 1536,
    },
    // Format preference order
    format: ['webp', 'png', 'jpg'],
  },
  css: ['./app/assets/css/main.css'],
  // Use Tailwind v4 via official Vite plugin
  vite: {
    plugins: [tailwindcss(), ...(vueMcpPlugin ? [vueMcpPlugin] : [])],
    // Reduce Vite verbosity; set SILENT_VITE=1 to only show errors
    logLevel: (process.env.SILENT_VITE === '1' ? 'error' : 'warn') as any,
    build: {
      // Enable minification for production performance
      minify: 'esbuild',
      // Enable code splitting
      rollupOptions: {
        onwarn(warning, handler) {
          const msg = String(warning?.message || '')
          // Hide Tailwind Vite plugin sourcemap warning noise
          if (/Sourcemap is likely to be incorrect/.test(msg)) return
          handler(warning)
        },
        output: {
          // Simplified chunk splitting to avoid circular dependencies
          manualChunks(id) {
            // Only split out node_modules as vendor chunk
            if (id.includes('node_modules')) {
              return 'vendor'
            }
          },
        },
      },
      // Optimize chunk size
      chunkSizeWarningLimit: 500, // Reduced from 1000 to catch large bundles
      cssCodeSplit: true,
      // Target modern browsers for smaller bundles
      target: 'es2020',
    },
    // Filter chatty plugin warnings in both dev and build
    // Note: This keeps errors visible; set SILENT_VITE=1 to hide infos/warns entirely
    customLogger: {
      hasWarned: false,
      info(msg: string) {
        if (process.env.SILENT_VITE === '1') return
        console.log(msg)
      },
      warn(msg: string) {
        const str = String(msg || '')
        if (
          /Sourcemap is likely to be incorrect/.test(str) ||
          /plugin @tailwindcss\/vite/.test(str)
        ) {
          return
        }
        if (process.env.SILENT_VITE === '1') return
        console.warn(str)
      },
      error(msg: string) {
        console.error(String(msg || ''))
      },
      clearScreen() {
        // noop: keep logs visible when needed
      },
    } as any,
  },
  ssr: true,
  nitro: {
    // Ensure Netlify Functions v2 features (incl. Blobs) are enabled
    compatibilityDate: '2025-06-27',
    // Enable compression for all responses
    compressPublicAssets: {
      gzip: true,
      brotli: true,
    },
    // Add security headers including CSP for Iconify + aggressive caching
    routeRules: {
      '/**': {
        headers: {
          'Content-Security-Policy':
            "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://gc.zgo.at; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: http: https: blob:; connect-src 'self' https://lovelybunchofcoconuts.goatcounter.com https://api.iconify.design; frame-ancestors 'none'; base-uri 'self'; form-action 'self';",
        },
      },
      // Aggressive caching for static assets with hashed filenames
      '/_nuxt/**': {
        headers: {
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      },
      // Cache images for 1 year (they have content-based paths)
      '/memes/**': {
        headers: {
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      },
      '/profiles/**': {
        headers: {
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      },
      // Cache fonts
      '/fonts/**': {
        headers: {
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      },
      // Shorter cache for HTML pages
      '/': {
        headers: {
          'Cache-Control': 'public, max-age=3600, must-revalidate',
        },
      },
    },
    minify: true,
    prerender: {
      routes: ['/', '/about'],
      crawlLinks: true,
    },
    ignore: [
      // Ignore all files and directories starting with one or more underscores
      '**/_*', // Files/directories starting with single underscore
      '**/__*', // Files/directories starting with double underscore or more
      // Ignore macOS and Windows system files
      '**/.DS_Store',
      '**/._*',
      '**/Thumbs.db',
    ],
    experimental: {
      openAPI: true,
    },
    externals: {
      inline: ['@nuxt/content'],
      external: [
        '@oxc-minify/binding-linux-x64-gnu',
        '@oxc-parser/binding-linux-x64-gnu',
        '@oxc-transform/binding-linux-x64-gnu',
      ],
    },
    // Persist likes in production using Netlify Blobs; use FS locally
    storage: {
      lboc_likes: {
        driver: 'netlify-blobs',
        // Netlify Blobs requires a store name (global across deploys)
        name: 'lboc_likes',
        // Ensure immediate read-after-write behavior for small counters
        consistency: 'strong',
        // Optional: default consistency is 'eventual'; keep default
      },
    },
    devStorage: {
      lboc_likes: {
        driver: 'fs',
        base: './server/.data/likes',
      },
    },
    // Silence harmless node-resolve warnings for virtual "#content/server" module
    rollupConfig: {
      onwarn(warning, handler) {
        const msg = String(warning?.message || '')
        // Silence unresolved virtual import warnings for Nuxt Content's server helper
        if (
          (warning as any)?.code === 'UNRESOLVED_IMPORT' &&
          /#content\/server/.test(msg)
        )
          return
        // Also silence node-resolve noise mentioning the same
        if (
          (warning as any)?.plugin === 'node-resolve' &&
          /#content\/server/.test(msg)
        )
          return
        // Hide circular dependency spam from third-party libs
        if ((warning as any)?.code === 'CIRCULAR_DEPENDENCY') return
        handler(warning)
      },
    },
  },
  // @ts-ignore - @nuxt/content module augments config at runtime
  content: {
    build: { markdown: { contentHeading: false } },
    renderer: {
      anchorLinks: false, // Disable automatic anchor link generation in headings
    },
    // NOTE: File ignore patterns handled via content/.nuxtignore and transformation filters (useContentCache).
  },

  // Site + sitemap configuration
  // Newer @nuxtjs/sitemap expects site.url to be present (or NUXT_PUBLIC_SITE_URL env)
  site: {
    url: 'https://lovelybunchofcoconuts.com',
  },
  sitemap: {
    autoI18n: false,
    xsl: false, // disable XSL stylesheet to avoid prerendering /__sitemap__/style.xsl
  } as any,

  app: {
    head: {
      htmlAttrs: {
        lang: 'en', // Fix accessibility issue
      },
      title: 'Lovely Bunch of Coconuts - British Humour, Quotes & Comedy',
      meta: [
        {
          name: 'description',
          content:
            'A curated celebration of British humour — wit, wisdom, and wonderfully absurd comedy from the greatest minds Britain has ever produced.',
        },
        { name: 'theme-color', content: '#C8102E' },

        // Open Graph / Facebook
        { property: 'og:type', content: 'website' },
        {
          property: 'og:title',
          content: 'Lovely Bunch of Coconuts - British Humour, Quotes & Comedy',
        },
        {
          property: 'og:description',
          content:
            'A curated celebration of British humour — wit, wisdom, and wonderfully absurd comedy from the greatest minds Britain has ever produced.',
        },
        { property: 'og:url', content: 'https://lovelybunchofcoconuts.com' },
        { property: 'og:site_name', content: 'Lovely Bunch of Coconuts' },
        {
          property: 'og:image',
          content: 'https://lovelybunchofcoconuts.com/text-bg-1200x630.png?v=2',
        },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:type', content: 'image/png' },

        // Twitter
        { name: 'twitter:card', content: 'summary_large_image' },
        {
          name: 'twitter:title',
          content: 'Lovely Bunch of Coconuts - British Humour, Quotes & Comedy',
        },
        {
          name: 'twitter:description',
          content:
            'A curated celebration of British humour — wit, wisdom, and wonderfully absurd comedy.',
        },
        {
          name: 'twitter:image',
          content: 'https://lovelybunchofcoconuts.com/text-bg-1200x630.png?v=2',
        },

        // Additional SEO
        {
          name: 'keywords',
          content:
            'British humour, comedy, quotes, Monty Python, Blackadder, Fawlty Towers, Oscar Wilde, British wit, satire',
        },
        { name: 'author', content: 'Lovely Bunch of Coconuts' },
        { name: 'robots', content: 'index, follow' },

        // Mobile optimization (fix a11y):
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        // Favicons — modern minimal set; manifest handles all other sizes
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '192x192',
          href: '/favicon/favicon-192x192.png',
        },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/favicon/site.webmanifest' },
        // Canonical home URL
        { rel: 'canonical', href: 'https://lovelybunchofcoconuts.com/' },
        // Preconnect to GoatCounter analytics domain — saves ~470ms DNS+TCP+TLS
        { rel: 'preconnect', href: 'https://gc.zgo.at' },
        {
          rel: 'preconnect',
          href: 'https://lovelybunchofcoconuts.goatcounter.com',
        },
        // Preload critical logo image
        {
          rel: 'preload',
          href: '/LovelyBunchOfCoconuts.png',
          as: 'image',
          type: 'image/png',
          fetchpriority: 'high',
        },
      ],
      // Inline critical styles — background is handled by CSS vars via data-theme attribute
      style: [
        {
          children:
            'html,body{margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;}#__nuxt{min-height:100vh;}*{box-sizing:border-box;}#modal-root{position:fixed;inset:0;pointer-events:none;}',
        } as any,
      ],
      script: [
        // CRITICAL: Inline blocking script — runs synchronously before first paint.
        // Reads localStorage and applies data-theme to <html> immediately so there
        // is never a flash of the wrong theme on full page loads / hard navigations.
        // Must be synchronous (no async/defer) so it runs before CSS is applied.
        {
          innerHTML: `(function(){try{var k='lboc-theme-override';var o=localStorage.getItem(k);var t=o==='light'||o==='dark'?o:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`,
          tagPosition: 'head',
        } as any,
        // GoatCounter analytics (enabled only when env var is present)
        ...(process.env.NUXT_PUBLIC_GOATCOUNTER
          ? [
              {
                'data-goatcounter':
                  'https://lovelybunchofcoconuts.goatcounter.com/count',
                async: true,
                defer: true,
                src: 'https://gc.zgo.at/count.js',
              },
            ]
          : []),
      ],
      // Add security headers and font fallback
      noscript: [
        {
          innerHTML: 'JavaScript is required to view this website.',
        },
      ],
    },
  },
  hooks: {
    // Optional build-time suppression of noisy plugin warnings
    'build:before': () => {
      if (process.env.QUIET_BUILD !== '1') return
      const origWarn = console.warn
      console.warn = (...args: any[]) => {
        try {
          const msg = args.map((a) => String(a)).join(' ')
          if (
            /Sourcemap is likely to be incorrect/.test(msg) ||
            /plugin @tailwindcss\/vite/.test(msg)
          ) {
            return
          }
        } catch {}
        origWarn(...args)
      }
    },
    // content:file:beforeParse hook registered via inline module below for type safety
  },
  runtimeConfig: {
    public: {
      siteUrl: 'https://lovelybunchofcoconuts.com',
    },
  },
  // Performance optimizations
  experimental: {
    payloadExtraction: true, // Extract payload for better caching
    renderJsonPayloads: true, // Optimize JSON payloads
    extractAsyncDataHandlers: true, // Extract data handlers for ~39% bundle reduction
    viteEnvironmentApi: true, // Faster dev server with Vite environment API
    // Nuxt 4.4: typedPages enables fully typed route params/query via vue-router typed routes
    // Works with Vue Router 5's new typed route system — eliminates string-based route guessing
    typedPages: true,
  },
})
