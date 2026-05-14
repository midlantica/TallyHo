<template>
  <li>
    <NuxtLink
      :to="to"
      @click="$emit('click')"
      :class="[
        'flex items-center gap-2 rounded-none py-1.5 pr-4 pl-5 text-base no-underline transition-colors',
        isDark ? 'nav-menu-link--dark' : 'nav-menu-link--light',
      ]"
    >
      <span class="ml-auto tracking-widest uppercase">{{ label }}</span>
    </NuxtLink>
  </li>
</template>

<script setup>
  const { isDark } = useTheme()

  defineProps({
    to: {
      type: String,
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
  })

  defineEmits(['click'])
</script>

<style scoped>
  /* Dark mode */
  .nav-menu-link--dark {
    color: oklch(98% 0.004 247); /* slate-50 */
  }
  .nav-menu-link--dark:hover {
    background-color: oklch(26% 0.026 248); /* slate-800 */
    color: oklch(100% 0 0);
  }

  /* Light mode: charcoal text, warm grey hover */
  .nav-menu-link--light {
    color: var(--color-text-body);
  }
  .nav-menu-link--light:hover {
    background-color: oklch(91% 0.005 80); /* warm grey overlay */
    color: var(--color-text-body);
  }
</style>
