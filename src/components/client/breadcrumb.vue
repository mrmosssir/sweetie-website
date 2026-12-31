<template>
  <nav aria-label="麵包屑導覽" class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
    <template v-for="(item, index) in list" :key="`${item.path}-${index}`">
      <template v-if="index !== list.length - 1">
        <router-link :to="item.path" class="text-[#8FA0AA] hover:text-[#477182] transition-colors">
          {{ item.name }}
        </router-link>
        <span class="text-[#C8D4DA]">/</span>
      </template>
      <span v-else class="text-[#477182] font-medium truncate max-w-[240px] sm:max-w-none">{{ item.name }}</span>
    </template>
  </nav>
</template>

<script lang="ts" setup>
import { RouterLink } from "vue-router";

defineOptions({ name: "ClientBreadcrumb" });

export type BreadItem = {
  path: string;
  name: string;
};

defineProps<{
  list: BreadItem[];
}>();
</script>
