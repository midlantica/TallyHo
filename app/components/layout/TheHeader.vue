<!-- components/TheHeader.vue -->
<template>
  <header
    class="bg-theme-header sticky top-0 left-0 z-20 w-full py-1 shadow-[0_4px_12px_-2px_oklch(0%_0_0_/_0.4)]"
  >
    <div class="px-2 sm:px-3 md:px-5 lg:px-8">
      <!-- Single row: theme toggle | logo + socials | about/home icon -->
      <div class="flex items-center justify-between gap-1">
        <!-- Left: theme toggle -->
        <div class="flex items-center">
          <LayoutThemeToggle />
        </div>

        <!-- Center: logo + social icons stacked tightly -->
        <div class="flex flex-1 flex-col items-center gap-0">
          <button
            type="button"
            aria-label="Lovely Bunch of Coconuts — go to home page"
            class="no-underline hover:cursor-pointer! focus:outline-none"
            @click="handleMastheadClick"
          >
            <LogoComponent />
          </button>
        </div>

        <!-- Right: About icon (or Home icon when on /about) -->
        <div class="flex items-center">
          <NuxtLink
            v-if="isOnAbout"
            to="/"
            aria-label="Go to home page"
            :class="isDark ? 'text-white' : 'text-union-blue-900'"
            class="p-2 focus:outline-none"
          >
            <IconsIconHome class="icon-halo h-6 w-6" />
          </NuxtLink>
          <NuxtLink
            v-else
            to="/about"
            aria-label="About Lovely Bunch of Coconuts"
            :class="isDark ? 'text-white' : 'text-union-blue-900'"
            class="p-2 focus:outline-none"
          >
            <IconsIconAbout class="icon-halo h-6 w-6" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
  const route = useRoute()
  const { isDark, init } = useTheme()

  const isOnAbout = computed(() => route.path === '/about')

  onMounted(() => {
    init()
  })

  // Guard against double-clicks during reload
  const isReloading = ref(false)

  function handleMastheadClick() {
    if (isReloading.value) return

    isReloading.value = true
    setTimeout(() => {
      isReloading.value = false
    }, 3000)

    if (route.path !== '/') {
      window.location.href = '/'
    } else {
      window.location.reload()
    }
  }
</script>

<style scoped>
  .logo-hover-effect {
    transition: filter 0.5s ease-in-out;
  }

  .logo-hover-effect:hover {
    filter: brightness(0.8) contrast(1.1);
  }

  /* icon-halo styles live in ThemeToggle.vue; repeated here for nav icons */
  .icon-halo {
    transition: filter 0.2s ease;
  }

  a:hover .icon-halo {
    filter: drop-shadow(0 0 4px oklch(100% 0 0 / 0.9))
      drop-shadow(0 0 8px oklch(100% 0 0 / 0.5));
  }
</style>
