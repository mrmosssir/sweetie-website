<template>
  <div class="fixed top-5 right-5 z-[1200] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none">
    <transition-group name="toast">
      <div
        v-for="item in toasts"
        :key="item.id"
        role="status"
        class="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-lg border backdrop-blur-md text-sm font-medium"
        :class="toastClasses(item.type)"
      >
        <fa-icon :icon="toastIcon(item.type)" class="text-base shrink-0" />
        <span class="flex-1 leading-snug">{{ item.message }}</span>
        <button
          type="button"
          aria-label="關閉通知"
          class="opacity-60 hover:opacity-100 cursor-pointer p-1 transition-opacity"
          @click="removeToast(item.id)"
        >
          <fa-icon icon="xmark" class="text-xs" />
        </button>
      </div>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
import { useToast, type ToastType } from "@/composables/useToast";

defineOptions({ name: "AdminToast" });

const { toasts, removeToast } = useToast();

const toastClasses = (type: ToastType) => {
  switch (type) {
    case "success":
      return "bg-[#E8F8F2]/95 text-[#136E52] border-[#B6E8D6]";
    case "error":
      return "bg-[#FDECEF]/95 text-[#A82734] border-[#F7C5CE]";
    default:
      return "bg-white/95 text-[#1C2B33] border-[#E2ECEF]";
  }
};

const toastIcon = (type: ToastType) => {
  switch (type) {
    case "success":
      return "circle-check";
    case "error":
      return "circle-exclamation";
    default:
      return "triangle-exclamation";
  }
};
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(-8px) scale(0.97);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
</style>
