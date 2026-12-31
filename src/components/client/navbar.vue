<template>
  <header class="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E8EEF0]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
      <!-- Left: Brand Logo + Desktop Nav Links -->
      <div class="flex items-center gap-7 shrink-0">
        <router-link to="/" class="flex items-center gap-2 group">
          <span
            class="w-9 h-9 rounded-full bg-[#477182]/10 group-hover:bg-[#477182] text-[#477182] group-hover:text-white flex items-center justify-center transition-colors"
          >
            <fa-icon icon="stroopwafel" class="text-base" />
          </span>
          <span class="text-[#1C2B33] text-lg font-bold tracking-tight">SuShop</span>
        </router-link>

        <nav aria-label="主導覽" class="hidden lg:flex items-center gap-6 text-sm">
          <router-link
            to="/"
            class="transition-colors font-medium"
            :class="route.name === 'ClientHome' ? 'text-[#477182] font-semibold' : 'text-[#5A6B75] hover:text-[#1C2B33]'"
          >
            首頁
          </router-link>
          <router-link
            to="/shop"
            class="transition-colors font-medium"
            :class="route.name === 'ClientShop' ? 'text-[#477182] font-semibold' : 'text-[#5A6B75] hover:text-[#1C2B33]'"
          >
            全部商品
          </router-link>
          <router-link
            to="/order/history"
            class="transition-colors font-medium"
            :class="route.name === 'ClientOrderHistory' ? 'text-[#477182] font-semibold' : 'text-[#5A6B75] hover:text-[#1C2B33]'"
          >
            訂單查詢
          </router-link>
        </nav>
      </div>

      <!-- Center: Desktop Search Bar -->
      <form
        class="hidden md:flex flex-1 max-w-md items-center gap-2 h-10 px-4 rounded-full bg-[#F4F7F9] border border-transparent focus-within:bg-white focus-within:border-[#477182]/40 focus-within:ring-2 focus-within:ring-[#477182]/10 transition-all"
        @submit.prevent="handleSearch"
      >
        <fa-icon icon="search" class="text-[#8FA0AA] text-xs shrink-0" />
        <input
          v-model="searchText"
          type="text"
          aria-label="搜尋甜點或商品"
          class="w-full bg-transparent border-0 outline-none text-[#1C2B33] placeholder:text-[#94A3AD] text-sm"
          placeholder="搜尋商品名稱..."
        />
        <button
          v-if="searchText"
          type="button"
          aria-label="清除搜尋"
          class="text-[#94A3AD] hover:text-[#5A6B75] cursor-pointer p-0.5"
          @click="handleClearSearch"
        >
          <fa-icon icon="xmark" class="text-xs" />
        </button>
      </form>

      <!-- Right: Action Icons -->
      <div class="flex items-center gap-2 sm:gap-3 shrink-0">
        <menu-icon
          :icon="['far', 'heart']"
          :label="productStore.favorites.length"
          title="收藏清單"
          @click="handleOpenFavorites"
        />
        <menu-icon
          icon="cart-shopping"
          :label="cartStore.totalQuantity"
          title="購物車"
          @click="router.push('/cart')"
        />
        <menu-icon
          icon="clipboard-list"
          title="訂單查詢"
          class="lg:hidden"
          @click="router.push('/order/history')"
        />
        <menu-icon
          icon="bars"
          title="開啟選單"
          class="lg:hidden"
          @click="mobileMenuOpen = true"
        />
      </div>
    </div>
  </header>

  <!-- Mobile Navigation Drawer -->
  <transition name="fade">
    <div v-if="mobileMenuOpen" class="fixed inset-0 z-50 flex justify-end lg:hidden">
      <div class="fixed inset-0 bg-[#1C2B33]/40 backdrop-blur-xs" @click="mobileMenuOpen = false"></div>
      <div class="relative z-10 w-72 max-w-[85vw] bg-white h-full p-5 shadow-2xl flex flex-col">
        <div class="flex items-center justify-between pb-4 border-b border-[#E8EEF0]">
          <span class="font-bold text-[#1C2B33] flex items-center gap-2">
            <fa-icon icon="stroopwafel" class="text-[#477182]" />
            SuShop
          </span>
          <button
            type="button"
            aria-label="關閉選單"
            class="w-8 h-8 rounded-full bg-[#F4F7F9] text-[#5A6B75] flex items-center justify-center cursor-pointer"
            @click="mobileMenuOpen = false"
          >
            <fa-icon icon="xmark" class="text-sm" />
          </button>
        </div>

        <form class="mt-4 flex items-center gap-2 h-10 px-3.5 rounded-xl bg-[#F4F7F9]" @submit.prevent="handleMobileSearch">
          <fa-icon icon="search" class="text-[#8FA0AA] text-xs" />
          <input
            v-model="searchText"
            type="text"
            placeholder="搜尋商品..."
            class="w-full bg-transparent outline-none text-sm text-[#1C2B33]"
          />
        </form>

        <nav class="mt-5 flex flex-col gap-1.5 text-sm">
          <router-link
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="px-3.5 py-2.5 rounded-xl font-medium transition-colors"
            :class="route.path === link.to ? 'bg-[#477182]/10 text-[#477182] font-semibold' : 'text-[#5A6B75] hover:bg-[#F7F9FA]'"
            @click="mobileMenuOpen = false"
          >
            {{ link.label }}
          </router-link>
        </nav>
      </div>
    </div>
  </transition>

  <!-- Favorites Slide-Over Drawer -->
  <transition name="fade">
    <div v-if="favoritesOpen" class="fixed inset-0 z-50 flex justify-end">
      <div class="fixed inset-0 bg-[#1C2B33]/40 backdrop-blur-xs" @click="favoritesOpen = false"></div>
      <div class="relative z-10 w-80 sm:w-96 max-w-[90vw] bg-white h-full p-5 shadow-2xl flex flex-col">
        <div class="flex items-center justify-between pb-4 border-b border-[#E8EEF0]">
          <h2 class="text-base font-bold text-[#1C2B33]">收藏清單（{{ productStore.favorites.length }}）</h2>
          <button
            type="button"
            aria-label="關閉收藏清單"
            class="w-8 h-8 rounded-full bg-[#F4F7F9] text-[#5A6B75] flex items-center justify-center cursor-pointer"
            @click="favoritesOpen = false"
          >
            <fa-icon icon="xmark" class="text-sm" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto py-4">
          <div v-if="loadingFavorites" class="space-y-3">
            <div v-for="n in 3" :key="n" class="h-20 rounded-2xl bg-[#F4F7F9] animate-pulse"></div>
          </div>

          <div v-else-if="favoriteProducts.length === 0" class="py-14 text-center">
            <div class="w-12 h-12 rounded-full bg-[#F4F7F9] text-[#94A3AD] flex items-center justify-center mx-auto mb-3">
              <fa-icon :icon="['far', 'heart']" class="text-lg" />
            </div>
            <p class="text-sm font-medium text-[#5A6B75]">尚未收藏任何商品</p>
            <router-link
              to="/shop"
              class="inline-block mt-4 px-5 py-2 rounded-full bg-[#477182] text-white text-xs font-semibold"
              @click="favoritesOpen = false"
            >
              前往逛逛
            </router-link>
          </div>

          <ul v-else class="space-y-3">
            <li
              v-for="item in favoriteProducts"
              :key="item.id"
              class="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F7F9FA] border border-[#EDF2F4]"
            >
              <lazy-image
                :path="item.image"
                :width="120"
                :height="120"
                :alt="item.name"
                class="w-16 h-16 rounded-xl object-cover shrink-0 cursor-pointer"
                @click="handleGoProduct(item.id)"
              />
              <div class="min-w-0 flex-1">
                <p
                  class="text-sm font-semibold text-[#1C2B33] truncate cursor-pointer hover:text-[#477182]"
                  @click="handleGoProduct(item.id)"
                >
                  {{ item.name }}
                </p>
                <p class="text-sm font-bold text-[#477182] tabular-nums mt-0.5">{{ formatPrice(item.price) }}</p>
                <p v-if="item.stock <= 0" class="text-[11px] text-[#CF3E4B] mt-0.5">目前無庫存</p>
              </div>
              <button
                type="button"
                aria-label="移除收藏"
                class="w-8 h-8 rounded-full hover:bg-white text-[#94A3AD] hover:text-[#CF3E4B] flex items-center justify-center cursor-pointer transition-colors"
                @click="handleRemoveFavorite(item.id)"
              >
                <fa-icon icon="xmark" class="text-xs" />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </transition>
</template>

<script lang="ts" setup>
import { ref, watch } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import { useCartStore } from "@/stores/cart";
import { useProductStore } from "@/stores/product";
import { getProductsIdsApi } from "@/request/product";
import type { Product } from "@/types/product";
import { formatPrice } from "@/utils/format";
import menuIcon from "@/components/client/menuIcon.vue";
import LazyImage from "@/components/lazyImage.vue";

defineOptions({ name: "ClientNavbar" });

const route = useRoute();
const router = useRouter();
const cartStore = useCartStore();
const productStore = useProductStore();

const searchText = ref(String(route.query.search || ""));
const mobileMenuOpen = ref(false);
const favoritesOpen = ref(false);
const loadingFavorites = ref(false);
const favoriteProducts = ref<Product[]>([]);

const navLinks = [
  { label: "首頁", to: "/" },
  { label: "全部商品", to: "/shop" },
  { label: "購物車", to: "/cart" },
  { label: "訂單查詢", to: "/order/history" },
];

const handleSearch = () => {
  const q = searchText.value.trim();
  router.push({ path: "/shop", query: q ? { search: q } : {} });
};

const handleMobileSearch = () => {
  mobileMenuOpen.value = false;
  handleSearch();
};

const handleClearSearch = () => {
  searchText.value = "";
  if (route.path === "/shop") {
    router.push({ path: "/shop" });
  }
};

const handleOpenFavorites = async () => {
  favoritesOpen.value = true;
  if (productStore.favorites.length === 0) {
    favoriteProducts.value = [];
    return;
  }
  loadingFavorites.value = true;
  try {
    favoriteProducts.value = await getProductsIdsApi(productStore.favorites);
  } catch {
    favoriteProducts.value = [];
  } finally {
    loadingFavorites.value = false;
  }
};

const handleRemoveFavorite = (id: string) => {
  productStore.removeFavorites(id);
  favoriteProducts.value = favoriteProducts.value.filter((item) => item.id !== id);
};

const handleGoProduct = (id: string) => {
  favoritesOpen.value = false;
  router.push(`/product/${id}`);
};

watch(
  () => route.query.search,
  (val) => {
    searchText.value = String(val || "");
  },
);
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
