<template>
  <button
    @click="$emit('click')"
    :class="buttonClass"
    aria-label="Close"
    type="button"
  >
    <svg
      viewBox="0 0 24 24"
      :class="iconClass"
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <line x1="6" y1="6" x2="18" y2="18" class="close-line" />
      <line x1="18" y1="6" x2="6" y2="18" class="close-line" />
    </svg>
  </button>
</template>

<script setup>
  const props = defineProps({
    // Allow custom button classes to be passed in
    buttonClass: {
      type: String,
      default:
        'close-button group border-union-blue-600/30 absolute z-9999 hidden h-10 w-10 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-t bg-theme-elevated hover:cursor-pointer! focus:outline-none sm:flex',
    },
    // Allow custom icon classes to be passed in
    iconClass: {
      type: String,
      default: 'close-icon h-6 w-6 transition-colors',
    },
  })

  defineEmits(['click'])
</script>

<style scoped>
  /* Dark mode (default): dark charcoal X at rest */
  .close-button {
    color: hsl(0 0% 18% / 1) !important;
  }

  .close-button:hover {
    color: hsl(0 0% 5% / 1) !important;
  }

  /* Light mode: same dark X, slightly deeper on hover */
  :global([data-theme='light'] .close-button) {
    color: hsl(0 0% 18% / 1) !important;
  }

  :global([data-theme='light'] .close-button:hover) {
    color: hsl(0 0% 5% / 1) !important;
  }

  /* The SVG icon inherits color from the button via currentColor */
  .close-icon {
    color: inherit;
  }

  /* Thin X lines at rest */
  .close-line {
    stroke-width: 1.5;
    transition: stroke-width 120ms ease;
  }

  /* Slightly thicker on hover — target via parent button hover */
  .close-button:hover .close-line {
    stroke-width: 2.5;
  }

  /* Explicit border styling for larger screens */
  @media (width >= 40rem) {
    .close-button {
      border-top-width: 1px;
      border-top-style: solid;
    }
  }
</style>
