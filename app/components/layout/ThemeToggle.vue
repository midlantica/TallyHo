<!-- components/layout/ThemeToggle.vue -->
<template>
  <button
    type="button"
    :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
    :class="isDark ? 'text-white' : 'text-union-blue-900'"
    class="p-2 focus:outline-none"
    @click="toggleTheme"
  >
    <!-- Sun icon — shown in dark mode, click to go light -->
    <svg
      v-if="isDark"
      xmlns="http://www.w3.org/2000/svg"
      class="icon-halo h-6 w-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"
      />
    </svg>

    <!-- Moon icon — shown in light mode, click to go dark -->
    <svg
      v-else
      xmlns="http://www.w3.org/2000/svg"
      class="icon-halo h-6 w-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
      />
    </svg>
  </button>
</template>

<script setup>
  const { isDark, toggleTheme } = useTheme()
</script>

<style scoped>
  .icon-halo {
    transition: filter 0.2s ease;
  }

  button:hover .icon-halo {
    filter: drop-shadow(0 0 4px oklch(100% 0 0 / 0.9))
      drop-shadow(0 0 8px oklch(100% 0 0 / 0.5));
  }
</style>
