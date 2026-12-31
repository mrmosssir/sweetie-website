<template>
  <div class="space-y-6 sm:space-y-8">
    <!-- Page Header -->
    <div class="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#E8EEF0]">
      <div>
        <span class="inline-block w-7 h-1 rounded-full bg-[#477182] mb-2"></span>
        <h1 class="text-2xl sm:text-3xl font-bold text-[#1C2B33] tracking-tight">
          {{ pageTitle }}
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
        v-if="hasActiveFilter"
        type="button"
        class="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#F4F7F9] hover:bg-[#E7EFF2] text-xs font-semibold text-[#477182] cursor-pointer transition-colors"
        @click="handleResetFilters"
      >
        <fa-icon icon="xmark" class="text-xs" />
        <span>清除全部條件</span>
      </button>
    </div>

    <!-- Category Pills & Sort Bar -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          class="h-9 px-4 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0"
          :class="!selectedCategory ? 'bg-[#477182] text-white shadow-xs' : 'bg-[#F4F7F9] text-[#5A6B75] hover:bg-[#E7EFF2]'"
          @click="handleSelectCategory('')"
        >
          全部商品
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          class="h-9 px-4 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0"
          :class="
            selectedCategory === cat.id
              ? 'bg-[#477182] text-white shadow-xs'
              : 'bg-[#F4F7F9] text-[#5A6B75] hover:bg-[#E7EFF2]'
          "
          @click="handleSelectCategory(cat.id)"
        >
          {{ cat.name }}
        </button>
      </div>

      <div class="flex items-center gap-2 shrink-0 self-end sm:self-auto">
        <label for="shop-sort" class="text-xs text-[#8FA0AA] whitespace-nowrap">排序</label>
        <div class="relative">
          <select
            id="shop-sort"
            :value="selectedSort"
            class="appearance-none h-9 pl-4 pr-9 rounded-full bg-[#F4F7F9] border border-[#E5ECEF] text-xs font-medium text-[#1C2B33] outline-none focus:border-[#477182] cursor-pointer"
            @change="handleSelectSort(($event.target as HTMLSelectElement).value)"
          >
            <option value="">預設排序</option>
            <option value="price_asc">價格：由低到高</option>
            <option value="price_desc">價格：由高到低</option>
          </select>
          <svg
            class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5A6B75]"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fill-rule="evenodd"
              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
              clip-rule="evenodd"
            />
          </svg>
        </div>
      </div>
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
        {{ hasActiveFilter ? "找不到符合條件的商品" : "目前尚未上架商品" }}
      </p>
      <p class="text-xs sm:text-sm text-[#8FA0AA] mt-1.5">
        {{ hasActiveFilter ? "試試切換其他分類或清除搜尋條件。" : "請稍後再回來看看我們的新品。" }}
      </p>
      <button
        v-if="hasActiveFilter"
        type="button"
        class="mt-5 h-10 px-6 rounded-full bg-[#477182] hover:bg-[#365867] text-white text-sm font-semibold cursor-pointer transition-colors"
        @click="handleResetFilters"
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
import type { Category } from "@/types/category";
import type { ProductSimple } from "@/types/product";
import { getProductsApi } from "@/request/product";
import { getCategoryApi } from "@/request/category";

import Product from "@/components/client/product.vue";
import PaginationBar from "@/components/admin/pagination.vue";

defineOptions({
  name: "ClientShopPage",
});

const route = useRoute();
const router = useRouter();

const categories = ref<Category[]>([]);
const products = ref<ProductSimple[]>([]);
const pagination = ref<Partial<Pagination>>({});
const isLoading = ref(true);

const searchQuery = computed(() => String(route.query.search || "").trim());
const selectedCategory = computed(() => String(route.query.category || "").trim());
const selectedSort = computed(() => String(route.query.sort || "").trim());
const totalCount = computed(() => pagination.value.totalCount ?? products.value.length);
const hasActiveFilter = computed(() => Boolean(searchQuery.value || selectedCategory.value || selectedSort.value));

const pageTitle = computed(() => {
  if (searchQuery.value) return "搜尋結果";
  if (selectedCategory.value) {
    const matched = categories.value.find((c) => c.id === selectedCategory.value || c.name === selectedCategory.value);
    return matched ? matched.name : "分類商品";
  }
  return "全部商品";
});

const fetchCategories = async () => {
  try {
    categories.value = (await getCategoryApi()) || [];
  } catch {
    categories.value = [];
  }
};

const fetchProducts = async (page = 1) => {
  isLoading.value = true;
  try {
    const result = await getProductsApi(page, searchQuery.value, 12, selectedCategory.value, selectedSort.value);
    products.value = result.data;
    pagination.value = result.pagination || {};
  } catch (error) {
    console.error("Failed to fetch shop products:", error);
    products.value = [];
  } finally {
    isLoading.value = false;
  }
};

const updateQuery = (patch: Record<string, string>) => {
  const nextQuery: Record<string, string> = {
    ...(searchQuery.value ? { search: searchQuery.value } : {}),
    ...(selectedCategory.value ? { category: selectedCategory.value } : {}),
    ...(selectedSort.value ? { sort: selectedSort.value } : {}),
    ...patch,
  };
  Object.keys(nextQuery).forEach((k) => {
    if (!nextQuery[k]) delete nextQuery[k];
  });
  router.push({ path: "/shop", query: nextQuery });
};

const handleSelectCategory = (catId: string) => updateQuery({ category: catId });
const handleSelectSort = (sort: string) => updateQuery({ sort });
const handleResetFilters = () => router.push({ path: "/shop" });

const handlePageChange = (page: number) => {
  fetchProducts(page);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

fetchCategories();

watch(
  () => [route.query.search, route.query.category, route.query.sort],
  () => fetchProducts(1),
  { immediate: true },
);
</script>
