<template>
  <nav aria-label="麵包屑導覽" class="flex items-center gap-2 truncate">
    <template v-for="(item, index) in routerHistory" :key="item.path">
      <router-link
        :to="item.path"
        class="text-sm transition-colors truncate"
        :class="
          index === routerHistory.length - 1
            ? 'text-white font-semibold tracking-wide'
            : 'text-white/65 hover:text-white hidden sm:inline'
        "
      >
        {{ item.title }}
      </router-link>
      <fa-icon
        v-if="index < routerHistory.length - 1"
        icon="greater-than"
        class="text-[8px] text-white/45 hidden sm:inline shrink-0"
      />
    </template>
  </nav>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { useRoute } from "vue-router";

defineOptions({
  name: "AdminBreadcrumb",
});

const route = useRoute();

const routerHistory = computed(() => {
  return route.matched
    .filter((item) => item.meta?.title)
    .map((item) => ({
      title: String(item.meta.title),
      path: item.path,
    }));
});
</script>
