<template>
  <!-- Mobile Drawer Variant -->
  <nav v-if="mobile" class="flex-1 flex flex-col justify-between">
    <div class="flex flex-col gap-1.5">
      <router-link
        v-for="item in menu"
        :key="String(item.name)"
        :to="getRoutePath(item.path)"
        class="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all"
        :class="
          isActive(item.name)
            ? 'bg-white text-[#2A728D] shadow-sm font-semibold'
            : 'text-white/80 hover:bg-white/12 hover:text-white'
        "
        @click="emit('navigate')"
      >
        <fa-icon :icon="String(item.meta?.icon || 'cookie-bite')" class="w-4 text-center" />
        <span>{{ item.meta?.title }}</span>
      </router-link>
    </div>

    <div class="pt-4 border-t border-white/15 flex items-center gap-3 text-white">
      <div
        class="w-10 h-10 rounded-xl bg-[#FCE0CF] text-[#1C2B33] font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden"
      >
        <img v-if="userPhoto" :src="userPhoto" alt="管理員頭像" class="w-full h-full object-cover" />
        <span v-else>{{ userInitial }}</span>
      </div>
      <div class="min-w-0">
        <p class="text-xs font-semibold truncate">{{ userDisplayName }}</p>
        <p class="text-[11px] text-white/70 truncate">{{ userEmail }}</p>
      </div>
    </div>
  </nav>

  <!-- Desktop Slim Icon Rail Variant -->
  <nav v-else class="w-[82px] h-full flex flex-col items-center justify-between py-3 select-none">
    <router-link to="/admin" class="flex flex-col items-center gap-1.5 group">
      <div
        class="w-11 h-11 rounded-2xl bg-white/15 group-hover:bg-white/25 text-white flex items-center justify-center transition-colors"
      >
        <fa-icon icon="stroopwafel" class="text-xl" />
      </div>
      <span class="text-white font-bold text-xs tracking-wide">SuShop</span>
    </router-link>

    <div class="flex flex-col items-center gap-4 my-auto">
      <router-link
        v-for="item in menu"
        :key="String(item.name)"
        :to="getRoutePath(item.path)"
        class="group flex flex-col items-center gap-1.5"
      >
        <div
          class="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200"
          :class="
            isActive(item.name)
              ? 'bg-white text-[#2A728D] shadow-[0_6px_16px_rgba(16,42,56,0.22)] scale-105'
              : 'text-white/75 group-hover:bg-white/14 group-hover:text-white'
          "
        >
          <fa-icon :icon="String(item.meta?.icon || 'cookie-bite')" class="text-base" />
        </div>
        <span
          class="text-[11px] tracking-wide transition-colors"
          :class="isActive(item.name) ? 'text-white font-semibold' : 'text-white/65 group-hover:text-white'"
        >
          {{ item.meta?.title }}
        </span>
      </router-link>
    </div>

    <!-- Bottom Admin Avatar -->
    <div
      :title="userEmail || '管理員'"
      class="w-10 h-10 rounded-xl bg-[#FCE0CF] text-[#1C2B33] font-bold text-sm flex items-center justify-center shadow-sm overflow-hidden ring-2 ring-white/25"
    >
      <img v-if="userPhoto" :src="userPhoto" alt="管理員頭像" class="w-full h-full object-cover" />
      <span v-else>{{ userInitial }}</span>
    </div>
  </nav>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { useRoute, useRouter, type RouteRecordName } from "vue-router";
import { auth } from "@/firebase";

defineOptions({
  name: "AdminSideBar",
});

withDefaults(
  defineProps<{
    mobile?: boolean;
  }>(),
  {
    mobile: false,
  },
);

const emit = defineEmits<{
  navigate: [];
}>();

const route = useRoute();
const router = useRouter();

const menu = computed(() => {
  return router.options.routes.find((r) => r.path === "/admin")?.children || [];
});

const getRoutePath = (childPath: string) => {
  return childPath ? `/admin/${childPath}` : "/admin";
};

const isActive = (name?: RouteRecordName) => {
  return route.name === name;
};

const userEmail = computed(() => auth.currentUser?.email || "");
const userPhoto = computed(() => auth.currentUser?.photoURL || "");
const userDisplayName = computed(() => auth.currentUser?.displayName || "管理員");
const userInitial = computed(() => {
  const source = auth.currentUser?.displayName || auth.currentUser?.email || "S";
  return source.trim().charAt(0).toUpperCase();
});
</script>
