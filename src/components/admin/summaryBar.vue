<template>
  <section class="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
    <!-- Left Hero Gradient Card (inspired by reference primary card) -->
    <div
      class="lg:col-span-7 xl:col-span-8 admin-hero-gradient rounded-[20px] p-5 sm:p-6 text-white relative overflow-hidden flex flex-col justify-between min-h-[148px]"
    >
      <div class="pointer-events-none absolute -top-10 -right-8 w-40 h-40 rounded-full bg-white/10"></div>
      <div class="pointer-events-none absolute -bottom-12 right-24 w-32 h-32 rounded-full bg-[#FCE0CF]/20"></div>

      <div class="relative z-10 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-white/80 tracking-wide">{{ primaryLabel }}</p>
          <div class="flex items-baseline gap-2.5 mt-1">
            <span class="text-3xl sm:text-4xl font-bold tabular-nums tracking-tight">{{ primaryValue }}</span>
            <span v-if="primaryUnit" class="text-sm text-white/80">{{ primaryUnit }}</span>
          </div>
        </div>

        <button
          v-if="actionLabel"
          type="button"
          class="h-10 px-4 rounded-xl bg-[#2A728D] hover:bg-[#215C73] active:scale-95 text-white text-sm font-semibold shadow-[0_6px_18px_rgba(16,42,56,0.25)] transition-all cursor-pointer flex items-center gap-2 shrink-0"
          @click="emit('action')"
        >
          <fa-icon icon="plus" class="text-xs" />
          <span>{{ actionLabel }}</span>
        </button>
      </div>

      <div v-if="stats && stats.length" class="relative z-10 flex flex-wrap items-center gap-3 mt-4">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="flex items-center gap-2.5 bg-white/16 backdrop-blur-xs rounded-xl px-3 py-1.5"
        >
          <span class="text-[11px] text-white/80 whitespace-nowrap">{{ stat.label }}</span>
          <span class="text-sm font-bold tabular-nums">{{ stat.value }}</span>
        </div>
      </div>
    </div>

    <!-- Right Warm Peach Highlight Card (inspired by reference secondary card) -->
    <div
      class="lg:col-span-5 xl:col-span-4 bg-[#FCE0CF] rounded-[20px] p-5 sm:p-6 text-[#1C2B33] flex flex-col justify-between min-h-[148px]"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-xs font-semibold text-[#5A6B75]">{{ secondaryLabel }}</p>
          <div class="flex items-baseline gap-2 mt-1">
            <span class="text-3xl sm:text-4xl font-bold tabular-nums tracking-tight text-[#1C2B33]">{{ secondaryValue }}</span>
            <span v-if="secondaryUnit" class="text-xs font-medium text-[#5A6B75]">{{ secondaryUnit }}</span>
          </div>
        </div>
        <div class="w-10 h-10 rounded-full bg-[#F2994A] text-white flex items-center justify-center shadow-xs shrink-0">
          <fa-icon :icon="secondaryIcon" class="text-sm" />
        </div>
      </div>

      <p class="text-xs text-[#5A6B75] leading-relaxed mt-3 bg-white/75 rounded-xl px-3.5 py-2.5">
        {{ secondaryHint }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
defineOptions({ name: "AdminSummaryBar" });

export interface SummaryStat {
  label: string;
  value: string | number;
}

withDefaults(
  defineProps<{
    primaryLabel: string;
    primaryValue: string | number;
    primaryUnit?: string;
    stats?: SummaryStat[];
    actionLabel?: string;
    secondaryLabel: string;
    secondaryValue: string | number;
    secondaryUnit?: string;
    secondaryHint: string;
    secondaryIcon?: string;
  }>(),
  {
    primaryUnit: "",
    stats: () => [],
    actionLabel: "",
    secondaryUnit: "",
    secondaryIcon: "triangle-exclamation",
  },
);

const emit = defineEmits<{
  action: [];
}>();
</script>
