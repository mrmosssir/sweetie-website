<template>
  <div class="space-y-6 sm:space-y-8">
    <!-- Page Header -->
    <div class="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#E8EEF0]">
      <div>
        <span class="inline-block w-7 h-1 rounded-full bg-[#477182] mb-2"></span>
        <h1 class="text-2xl sm:text-3xl font-bold text-[#1C2B33] tracking-tight">
          {{ searchQuery ? `搜尋結果` : "全部商品" }}
        </h1>
        <p class="text-xs sm:text-sm text-[#8FA0AA] mt-1 tabular-nums">
          <template v-if="searchQuery">
            關鍵字「<span class="text-[#1C2B33] font-medium">{{ searchQuery }}</span>」，共找到 {{ totalCount }} 項商品
          </template>
          <template v-else>
            精心烘焙的手作甜點，共 {{ totalCount }} 項商品
          </template>
        </p>
      </div>

      <button
        v-if="searchQuery"
        type="button"
        class="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#F4F7F9] hover:bg-[#E7EFF2] text-xs font-semibold text-[#477182] cursor-pointer transition-colors"
        @click="handleClearSearch"
      >
        <fa-icon icon="xmark" class="text-xs" />
        <span>清除搜尋條件</span>
      </button>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="isLoading" class="grid gap-4 sm:gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
      <div v-for="n in 8" :key="n" class="space-y-3">
        <div class="aspect-square rounded-2xl bg-[#F3F7F9] animate-pulse"></div>
        <div class="h-4 w-3/4 rounded bg-[#F3F7F9] animate-pulse"></div>
        <div class="h-4 w-1/3 rounded bg-[#F3F7F9] animate-pulse"></div>
        <div class="h-9 w-full rounded-xl bg-[#F3F7F9] animate-pulse"></div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="products.length === 0"
      class="rounded-3xl bg-[#F7F9FA] border border-[#E8EEF0] py-16 px-6 text-center"
    >
      <div class="w-14 h-14 rounded-full bg-white text-[#477182] shadow-xs flex items-center justify-center mx-auto mb-4">
        <fa-icon icon="bag-shopping" class="text-xl" />
      </div>
      <p class="text-base font-semibold text-[#1C2B33]">
        {{ searchQuery ? `找不到與「${searchQuery}」相關的商品` : "目前尚未上架商品" }}
      </p>
      <p class="text-xs sm:text-sm text-[#8FA0AA] mt-1.5">
        {{ searchQuery ? "試試其他關鍵字，或瀏覽所有商品。" : "請稍後再回來看看我們的新品。" }}
      </p>
      <button
        v-if="searchQuery"
        type="button"
        class="mt-5 h-10 px-6 rounded-full bg-[#477182] hover:bg-[#365867] text-white text-sm font-semibold cursor-pointer transition-colors"
        @click="handleClearSearch"
      >
        瀏覽全部商品
      </button>
    </div>

    <!-- Product Grid -->
    <div v-else class="grid gap-4 sm:gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
      <Product v-for="item in products" :key="item.id" :product="item" />
    </div>

    <!-- Pagination -->
    <div v-if="!isLoading && pagination.totalPages && pagination.totalPages > 1" class="pt-4">
      <PaginationBar :pagination="pagination" @change="handlePageChange" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { Pagination } from "@/types/api";
import type { ProductSimple } from "@/types/product";
import { getProductsApi } from "@/request/product";

import Product from "@/components/client/product.vue";
import PaginationBar from "@/components/admin/pagination.vue";

defineOptions({
  name: "ClientShopPage",
});

const route = useRoute();
const router = useRouter();

const currentPage = ref<number>(1);
const products = ref<ProductSimple[]>([]);
const pagination = ref<Partial<Pagination>>({});
const isLoading = ref(true);

const searchQuery = computed(() => String(route.query.search || "").trim());
const totalCount = computed(() => pagination.value.totalCount ?? products.value.length);

const fetchProducts = async (page = 1) => {
  isLoading.value = true;
  currentPage.value = page;
  try {
    const result = await getProductsApi(page, searchQuery.value, 12);
    products.value = result.data;
    pagination.value = result.pagination || {};
  } catch (error) {
    console.error("Failed to fetch shop products:", error);
    products.value = [];
  } finally {
    isLoading.value = false;
  }
};

const handlePageChange = (page: number) => {
  fetchProducts(page);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const handleClearSearch = () => {
  router.push({ path: "/shop" });
};

watch(
  () => route.query.search,
  () => fetchProducts(1),
  { immediate: true },
);
</script>
