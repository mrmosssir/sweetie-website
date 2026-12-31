<template>
  <header class="flex items-center justify-between gap-3 px-1.5 sm:px-2 py-1 text-white shrink-0">
    <!-- Left: Mobile Hamburger + Breadcrumb / Page Title -->
    <div class="flex items-center gap-3 min-w-0">
      <button
        type="button"
        aria-label="開啟選單"
        class="lg:hidden w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
        @click="emit('toggle-menu')"
      >
        <fa-icon icon="bars" class="text-sm" />
      </button>

      <router-link
        to="/"
        title="前往前台商店"
        class="hidden sm:flex items-center gap-2 text-xs text-white/85 hover:text-white transition-colors shrink-0"
      >
        <span class="w-7 h-7 rounded-full bg-white text-[#2A728D] flex items-center justify-center shadow-xs">
          <fa-icon icon="arrow-left" class="text-[11px]" />
        </span>
        <span class="font-medium">前台</span>
      </router-link>

      <span class="hidden sm:block h-4 w-px bg-white/20"></span>

      <Breadcrumb class="min-w-0" />
    </div>

    <!-- Right: Search Pill + Logout -->
    <div class="flex items-center gap-2 sm:gap-3 shrink-0">
      <form
        class="flex items-center gap-1.5 h-9 px-3 rounded-full bg-white/15 focus-within:bg-white text-white focus-within:text-[#1C2B33] transition-all w-40 sm:w-56 md:w-64"
        @submit.prevent="handleSearch"
      >
        <fa-icon icon="search" class="text-xs opacity-75 shrink-0" />
        <input
          v-model="search"
          type="text"
          placeholder="搜尋關鍵字..."
          aria-label="搜尋"
          class="w-full bg-transparent border-0 outline-none text-xs sm:text-sm placeholder:text-white/70 focus:placeholder:text-[#8FA0AA]"
        />
        <button
          v-if="search"
          type="button"
          aria-label="清除搜尋"
          class="opacity-70 hover:opacity-100 cursor-pointer p-0.5"
          @click="handleClearSearch"
        >
          <fa-icon icon="xmark" class="text-xs" />
        </button>
      </form>

      <button
        type="button"
        title="登出"
        aria-label="登出"
        class="h-9 px-3 sm:px-3.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 text-white text-xs font-medium flex items-center gap-2 cursor-pointer transition-all"
        @click="handleLogout"
      >
        <fa-icon icon="right-from-bracket" class="text-xs" />
        <span class="hidden sm:inline">登出</span>
      </button>
    </div>
  </header>
</template>

<script lang="ts" setup>
import { ref, watch } from "vue";
import { signOut } from "firebase/auth";
import { useRoute, useRouter } from "vue-router";
import { auth } from "@/firebase";
import { useAdminStore } from "@/stores/admin";
import Breadcrumb from "@/components/admin/breadcrumb.vue";

defineOptions({
  name: "AdminHeader",
});

const emit = defineEmits<{
  "toggle-menu": [];
}>();

const route = useRoute();
const router = useRouter();
const adminStore = useAdminStore();

const search = ref<string>(adminStore.search);

const handleLogout = async () => {
  adminStore.setSearch("");
  await signOut(auth);
  router.push({ path: "/login" });
};

const handleSearch = () => {
  adminStore.setSearch(search.value.trim());
};

const handleClearSearch = () => {
  search.value = "";
  adminStore.setSearch("");
};

watch(
  () => route.path,
  () => {
    search.value = "";
    adminStore.setSearch("");
  },
);
</script>
