<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <p v-if="totalCount > 0" class="text-xs text-[#8FA0AA] tabular-nums">
      共 <span class="font-semibold text-[#5A6B75]">{{ totalCount }}</span> 筆資料，第 {{ currentPage }} / {{ totalPages }} 頁
    </p>
    <div v-else></div>

    <div v-if="totalPages > 1" class="flex items-center gap-1.5">
      <button
        type="button"
        aria-label="上一頁"
        class="w-9 h-9 rounded-xl text-sm flex items-center justify-center transition-all"
        :class="
          currentPage <= 1
            ? 'bg-[#F3F7F9] text-[#B8C6CE] cursor-not-allowed'
            : 'bg-[#F3F7F9] text-[#4B6E7E] hover:bg-[#E2ECEF] cursor-pointer active:scale-95'
        "
        :disabled="currentPage <= 1"
        @click="handleChange(currentPage - 1)"
      >
        <fa-icon icon="angle-left" class="text-xs" />
      </button>

      <button
        v-for="num in list"
        :key="num"
        type="button"
        class="min-w-9 h-9 px-2.5 rounded-xl text-xs font-semibold tabular-nums transition-all cursor-pointer active:scale-95"
        :class="
          currentPage === num
            ? 'bg-[#2A728D] text-white shadow-[0_4px_12px_rgba(42,114,141,0.28)]'
            : 'bg-[#F3F7F9] text-[#5A6B75] hover:bg-[#E2ECEF]'
        "
        @click="handleChange(num)"
      >
        {{ num }}
      </button>

      <button
        type="button"
        aria-label="下一頁"
        class="w-9 h-9 rounded-xl text-sm flex items-center justify-center transition-all"
        :class="
          currentPage >= totalPages
            ? 'bg-[#F3F7F9] text-[#B8C6CE] cursor-not-allowed'
            : 'bg-[#F3F7F9] text-[#4B6E7E] hover:bg-[#E2ECEF] cursor-pointer active:scale-95'
        "
        :disabled="currentPage >= totalPages"
        @click="handleChange(currentPage + 1)"
      >
        <fa-icon icon="angle-right" class="text-xs" />
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import type { Pagination } from "@/types/api";

defineOptions({ name: "AdminPagination" });

const props = defineProps<{
  pagination: Partial<Pagination>;
}>();

const emit = defineEmits<{
  change: [page: number];
}>();

const currentPage = computed(() => props.pagination?.currentPage || 1);
const totalPages = computed(() => props.pagination?.totalPages || 0);
const totalCount = computed(() => props.pagination?.totalCount || 0);

const list = computed(() => {
  if (totalPages.value <= 0) return [];
  const start = Math.max(1, currentPage.value - 2);
  const end = Math.min(totalPages.value, currentPage.value + 2);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
});

const handleChange = (page: number) => {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return;
  emit("change", page);
};
</script>
