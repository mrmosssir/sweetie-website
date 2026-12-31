<template>
  <div class="min-h-dvh flex flex-col bg-white text-[#1C2B33]">
    <navbar />

    <div class="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div v-if="route.meta.ads" class="mt-4 sm:mt-6">
        <banner :list="advertises" :loading="isLoadingAds" />
      </div>
      <main class="py-6 sm:py-8 lg:py-10">
        <router-view />
      </main>
    </div>

    <footer class="bg-[#477182] text-white mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <router-link to="/" class="flex items-center gap-2 text-white">
          <fa-icon icon="stroopwafel" class="text-lg" />
          <span class="font-bold tracking-tight text-base">SuShop</span>
        </router-link>

        <nav aria-label="頁尾導覽" class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/80">
          <router-link to="/" class="hover:text-white transition-colors">首頁</router-link>
          <router-link to="/shop" class="hover:text-white transition-colors">全部商品</router-link>
          <router-link to="/cart" class="hover:text-white transition-colors">購物車</router-link>
          <router-link to="/order/history" class="hover:text-white transition-colors">訂單查詢</router-link>
        </nav>

        <p class="text-xs text-white/70">&copy; 2026 SuShop. All rights reserved.</p>
      </div>
    </footer>

    <AdminToast />
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { useRoute } from "vue-router";

import { useCartStore } from "@/stores/cart";
import { useProductStore } from "@/stores/product";

import type { Advertise } from "@/types/advertise";
import { getAdvertiseApi } from "@/request/advertise";

import Navbar from "@/components/client/navbar.vue";
import Banner from "@/components/client/banner.vue";
import AdminToast from "@/components/admin/toast.vue";

defineOptions({
  name: "ClientLayout",
});

const route = useRoute();

const cartStore = useCartStore();
const productStore = useProductStore();

const advertises = ref<Advertise[]>([]);
const isLoadingAds = ref(true);

const handleFetchData = async () => {
  isLoadingAds.value = true;
  try {
    advertises.value = await getAdvertiseApi();
  } catch (error) {
    console.error("Failed to fetch advertise data:", error);
  } finally {
    isLoadingAds.value = false;
  }
};

handleFetchData();
productStore.initFavorites();
cartStore.initCart();
</script>
