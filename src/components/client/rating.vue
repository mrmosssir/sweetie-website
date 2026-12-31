<template>
  <div class="flex items-center gap-1">
    <div v-for="(color, index) in rateColors" :key="index" class="relative w-4 h-5">
      <fa-icon :icon="['fas', 'star-half']" :class="[color[0], 'text-sm absolute top-1/2 -translate-y-1/2 left-0']" />
      <fa-icon :icon="['fas', 'star-half']" :class="[color[1], 'text-sm absolute scale-x-[-1] top-1/2 -translate-y-1/2 left-0']" />
    </div>
    <span class="text-xs font-medium text-[#5A6B75] ml-1.5 tabular-nums">
      {{ formattedRate }}
    </span>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";

defineOptions({ name: "ClientRating" });

const props = withDefaults(
  defineProps<{
    rate?: number;
  }>(),
  {
    rate: 0,
  },
);

const maxRate = 5;

const safeRate = computed(() => {
  const num = Number(props.rate ?? 0);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(maxRate, num);
});

const formattedRate = computed(() => safeRate.value.toFixed(1));

const halfRate = computed(() => Math.min(maxRate, Math.ceil(safeRate.value * 2) / 2));

const rateColors = computed(() => {
  const colors: string[][] = [];
  for (let index = 0; index < maxRate; index += 1) {
    const leftHalf = index + 0.5 <= halfRate.value ? "text-[#F2B03E]" : "text-[#DCE4E8]";
    const rightHalf = index + 1 <= halfRate.value ? "text-[#F2B03E]" : "text-[#DCE4E8]";
    colors.push([leftHalf, rightHalf]);
  }
  return colors;
});
</script>
