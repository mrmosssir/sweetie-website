<template>
  <!-- Loading Skeleton -->
  <div v-if="loading" class="rounded-2xl border border-[#E6EFF2] overflow-hidden bg-white">
    <div class="bg-[#F3F7F9] h-11 px-4 flex items-center gap-4">
      <div v-for="n in Math.min(columns.length, 6)" :key="n" class="h-3 bg-[#DCE6EA] rounded-full flex-1 animate-pulse"></div>
    </div>
    <div v-for="row in 5" :key="row" class="px-4 py-4 border-t border-[#EDF3F5] flex items-center gap-4">
      <div v-for="n in Math.min(columns.length, 6)" :key="n" class="h-4 bg-[#F1F5F7] rounded-md flex-1 animate-pulse"></div>
    </div>
  </div>

  <!-- Empty State -->
  <div
    v-else-if="data.length === 0"
    class="rounded-2xl border border-dashed border-[#D5E3E8] bg-[#F8FBFC] py-14 px-6 text-center"
  >
    <div class="w-12 h-12 rounded-2xl bg-[#E7EFF2] text-[#4B6E7E] flex items-center justify-center mx-auto mb-3">
      <fa-icon icon="clipboard-list" class="text-lg" />
    </div>
    <p class="text-sm font-semibold text-[#1C2B33]">{{ emptyText }}</p>
    <p class="text-xs text-[#8FA0AA] mt-1">可嘗試調整搜尋條件，或點擊上方按鈕新增資料</p>
  </div>

  <!-- Desktop Table -->
  <div v-else>
    <div class="hidden md:block rounded-2xl border border-[#E6EFF2] overflow-hidden bg-white">
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead>
            <tr class="bg-[#F3F7F9] border-b border-[#E6EFF2]">
              <th
                v-for="column in columns"
                :key="column.key || column.name"
                class="py-3 px-4 text-xs font-semibold text-[#5A6B75] whitespace-nowrap"
                :class="alignClass(column.align)"
              >
                {{ column.name }}
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#EDF3F5]">
            <tr
              v-for="(item, index) in data"
              :key="item.id || index"
              class="hover:bg-[#F7FAFB] transition-colors"
            >
              <td
                v-for="column in columns"
                :key="column.key || `col_${index}`"
                class="py-3.5 px-4 text-sm text-[#1C2B33] align-middle"
                :class="alignClass(column.align)"
              >
                <slot v-if="column.custom" :name="column.key" :item="item"></slot>
                <span v-else class="block">{{ column.key ? item[column.key] : "" }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Mobile Card View -->
    <div class="md:hidden flex flex-col gap-3">
      <div
        v-for="(item, index) in data"
        :key="item.id || index"
        class="rounded-2xl border border-[#E6EFF2] bg-white p-4 shadow-[0_2px_10px_rgba(28,43,51,0.04)] space-y-2.5"
      >
        <div
          v-for="column in columns"
          :key="column.key || `mcol_${index}`"
          class="flex items-start justify-between gap-3 text-sm"
        >
          <span class="text-xs font-medium text-[#8FA0AA] shrink-0 pt-0.5">{{ column.name }}</span>
          <div class="text-right text-[#1C2B33] min-w-0 flex-1 flex justify-end">
            <slot v-if="column.custom" :name="column.key" :item="item"></slot>
            <span v-else class="break-words">{{ column.key ? item[column.key] : "" }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
defineOptions({
  name: "AdminTable",
});

export type TableColumn = {
  name: string;
  key?: string;
  custom?: boolean;
  align?: "left" | "center" | "right";
};

withDefaults(
  defineProps<{
    columns: TableColumn[];
    data: Record<string, any>[];
    loading?: boolean;
    emptyText?: string;
  }>(),
  {
    loading: false,
    emptyText: "目前沒有資料",
  },
);

const alignClass = (align?: "left" | "center" | "right") => {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
};
</script>
