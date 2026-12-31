<template>
  <button
    type="button"
    :title="title"
    :aria-label="title"
    class="relative w-10 h-10 rounded-full hover:bg-[#F4F7F9] text-[#455660] hover:text-[#477182] flex items-center justify-center cursor-pointer transition-colors"
  >
    <fa-icon :icon="icon" class="text-[17px]" />
    <span
      v-if="Number(label) > 0"
      class="absolute top-0.5 right-0.5 bg-[#477182] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center tabular-nums ring-2 ring-white"
    >
      {{ Number(label) > 99 ? "99+" : label }}
    </span>
  </button>
</template>

<script lang="ts" setup>
defineOptions({ name: "ClientMenuIcon" });

defineProps<{
  icon: Array<string> | string;
  label?: number | string;
  title?: string;
}>();
</script>
