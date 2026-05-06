<!-- components/ProfileImage.vue -->
<!-- Profile image component -->
<template>
  <div :class="['relative block', sizeClasses]">
    <img
      v-if="imagePath"
      :src="imagePath"
      :alt="profileName"
      width="800"
      height="800"
      :class="['filter-profile rounded-full object-cover', sizeClasses]"
      loading="lazy"
      decoding="async"
    />
  </div>
</template>

<script setup>
  const props = defineProps({
    imagePath: { type: String, required: true },
    profileName: { type: String, required: true },
    status: { type: String, default: 'profile' }, // kept for API compatibility
    size: { type: String, default: 'medium' }, // 'small', 'medium', 'large', 'modal'
    badgeSize: { type: String, default: 'normal' }, // kept for API compatibility
  })

  // Size classes for image based on size prop
  const sizeClasses = computed(() => {
    switch (props.size) {
      case 'small':
        return 'h-24 w-24 sm:h-32 sm:w-32'
      case 'large':
        return 'h-32 w-32 sm:h-40 sm:w-40'
      case 'modal':
        return 'h-40 w-40 sm:h-40 sm:w-40' // 10rem x 10rem (below 640px), then same size
      case 'medium':
      default:
        return 'h-24 w-24 sm:h-40 sm:w-40'
    }
  })
</script>

<style scoped>
  /* Grayscale filter for profile images */
  .filter-profile {
    filter: grayscale(1);
  }

  /* Badge positioning — kept for future use */
  .badge-top-left {
    top: 0.65rem;
    left: 0.45rem;
  }

  .badge-top-right {
    top: 0.65rem;
    right: 0.45rem;
  }

  .badge-bottom-right {
    bottom: 0.65rem;
    right: 0.45rem;
  }

  .badge-bottom-left {
    bottom: 0.65rem;
    left: 0.45rem;
  }
</style>
