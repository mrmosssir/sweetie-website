<template>
  <div class="h-dvh admin-shell-gradient flex overflow-hidden p-2 sm:p-3.5 lg:p-4 gap-0 lg:gap-3">
    <!-- Desktop Slim Rail Sidebar -->
    <SideBar class="hidden lg:flex shrink-0" />

    <!-- Mobile Drawer Sidebar -->
    <transition name="drawer">
      <div v-if="mobileMenuOpen" class="fixed inset-0 z-50 flex lg:hidden">
        <div class="fixed inset-0 bg-[#1C2B33]/50 backdrop-blur-xs" @click="mobileMenuOpen = false"></div>
        <div class="relative z-10 w-64 max-w-[80vw] admin-shell-gradient h-full p-5 shadow-2xl flex flex-col">
          <div class="flex items-center justify-between mb-6">
            <router-link to="/admin" class="flex items-center gap-2.5 text-white" @click="mobileMenuOpen = false">
              <div class="w-9 h-9 rounded-full bg-white text-[#2A728D] flex items-center justify-center">
                <fa-icon icon="stroopwafel" class="text-base" />
              </div>
              <span class="font-bold text-lg tracking-tight">SuShop</span>
            </router-link>
            <button
              type="button"
              aria-label="關閉選單"
              class="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer"
              @click="mobileMenuOpen = false"
            >
              <fa-icon icon="xmark" class="text-sm" />
            </button>
          </div>
          <SideBar mobile @navigate="mobileMenuOpen = false" />
        </div>
      </div>
    </transition>

    <!-- Main Right Frame: Top Header + Large White Rounded Canvas -->
    <div class="flex-1 flex flex-col min-w-0 h-full gap-2.5 sm:gap-3">
      <Header @toggle-menu="mobileMenuOpen = true" />
      <main
        class="flex-1 bg-white rounded-[22px] sm:rounded-[26px] shadow-[0_14px_40px_rgba(20,42,54,0.18)] overflow-y-auto p-4 sm:p-6 lg:p-7 min-h-0"
      >
        <router-view />
      </main>
    </div>

    <Modal />
    <AdminToast />
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import SideBar from "@/components/admin/sidebar.vue";
import Header from "@/components/admin/header.vue";
import Modal from "@/components/admin/modal/index.vue";
import AdminToast from "@/components/admin/toast.vue";

defineOptions({
  name: "AdminLayout",
});

const mobileMenuOpen = ref(false);
</script>

<style scoped>
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}
</style>
