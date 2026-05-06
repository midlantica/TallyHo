<template>
  <div class="mt-20 flex flex-col items-center justify-center gap-3">
    <h1
      class="font-300 text-center text-xl"
      :class="isDark ? 'text-theme-body' : 'text-[#1a1a1a]'"
    >
      {{ message }}
    </h1>
    <button
      class="bg-union-blue-700 hover:bg-union-blue-600 cursor-pointer! rounded-full border-none px-6 py-2.5 text-base tracking-wider text-white transition"
      @click="$emit('clear-search')"
    >
      Clear Search
    </button>
  </div>
</template>

<script setup>
  const props = defineProps({
    message: { type: String, default: 'No results found' },
  })
  const { isDark } = useTheme()
</script>
