<template>
  <div
    role="dialog"
    aria-modal="true"
    class="relative flex flex-col bg-white w-full max-h-[88dvh] rounded-[24px] shadow-[0_24px_60px_rgba(20,42,54,0.28)] overflow-hidden"
    :class="size === 'lg' ? 'max-w-2xl' : 'max-w-lg'"
  >
    <div class="flex justify-between items-center px-6 py-4 border-b border-[#E6EFF2] shrink-0">
      <h2 class="text-base font-bold text-[#1C2B33] tracking-tight">{{ title }}</h2>
      <button
        type="button"
        aria-label="關閉視窗"
        class="w-8 h-8 rounded-full bg-[#F3F7F9] hover:bg-[#E2ECEF] text-[#5A6B75] flex items-center justify-center cursor-pointer transition-colors"
        @click="$emit('close')"
      >
        <fa-icon icon="xmark" class="text-sm" />
      </button>
    </div>

    <div class="text-sm flex-1 overflow-y-auto px-6 py-5">
      <slot name="body"></slot>
    </div>

    <div class="px-6 py-4 border-t border-[#E6EFF2] bg-[#FAFDFE] shrink-0">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script lang="ts" setup>
defineOptions({ name: "BaseModal" });

defineEmits<{
  close: [];
}>();

withDefaults(
  defineProps<{
    title?: string;
    size?: "md" | "lg";
  }>(),
  {
    title: "",
    size: "md",
  },
);
</script>
