<template>
  <ol class="flex items-center justify-center gap-2 sm:gap-4 mb-8">
    <li v-for="(step, idx) in steps" :key="step.label" class="flex items-center gap-2 sm:gap-3">
      <div class="flex items-center gap-2">
        <span
          class="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center tabular-nums transition-colors"
          :class="
            idx + 1 < current
              ? 'bg-[#E6F7F1] text-[#1A8F6B]'
              : idx + 1 === current
                ? 'bg-[#477182] text-white shadow-xs'
                : 'bg-[#F0F4F6] text-[#94A3AD]'
          "
        >
          <fa-icon v-if="idx + 1 < current" icon="check" class="text-[11px]" />
          <span v-else>{{ idx + 1 }}</span>
        </span>
        <span
          class="text-xs sm:text-sm font-medium whitespace-nowrap"
          :class="idx + 1 <= current ? 'text-[#1C2B33] font-semibold' : 'text-[#94A3AD]'"
        >
          {{ step.label }}
        </span>
      </div>
      <span
        v-if="idx < steps.length - 1"
        class="w-6 sm:w-12 h-px"
        :class="idx + 1 < current ? 'bg-[#477182]' : 'bg-[#DCE5E9]'"
      ></span>
    </li>
  </ol>
</template>

<script setup lang="ts">
defineOptions({ name: "CheckoutSteps" });

defineProps<{
  current: 1 | 2 | 3;
}>();

const steps = [{ label: "購物車" }, { label: "填寫資料" }, { label: "完成訂購" }];
</script>
