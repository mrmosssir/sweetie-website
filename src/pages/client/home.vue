<template>
  <div class="space-y-12 sm:space-y-16">
    <!-- Category Strip -->
    <section v-if="isLoading || categories.length > 0" aria-label="商品分類">
      <div v-if="isLoading" class="flex items-center justify-center gap-6 overflow-hidden py-2">
        <div v-for="n in 5" :key="n" class="flex flex-col items-center gap-2.5 shrink-0">
          <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#F3F7F9] animate-pulse"></div>
          <div class="w-14 h-3 rounded bg-[#F3F7F9] animate-pulse"></div>
        </div>
      </div>

      <div v-else class="overflow-x-auto pb-2">
        <div class="flex items-start justify-center gap-5 sm:gap-8 w-fit mx-auto px-2">
          <router-link
            v-for="category in categories"
            :key="category.id"
            :to="{ path: '/shop', query: { category: category.id } }"
            class="group flex flex-col items-center shrink-0 w-20 sm:w-24"
          >
            <div
              class="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-[#F5F8F9] ring-2 ring-transparent group-hover:ring-[#477182]/45 transition-all shadow-xs"
            >
              <lazy-image
                :path="category.image"
                :width="180"
                :height="180"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                :alt="category.name"
              />
            </div>
            <p class="text-xs sm:text-sm font-medium text-[#455660] group-hover:text-[#477182] text-center mt-2.5 transition-colors line-clamp-1">
              {{ category.name }}
            </p>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Hot Products Section -->
    <section aria-label="熱門商品">
      <div class="flex items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <span class="inline-block w-7 h-1 rounded-full bg-[#477182] mb-2"></span>
          <h2 class="text-xl sm:text-2xl font-bold text-[#1C2B33] tracking-tight">熱門商品</h2>
          <p class="text-xs sm:text-sm text-[#8FA0AA] mt-1">最多顧客回購的人氣甜點精選</p>
        </div>
        <router-link
          to="/shop"
          class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#477182] hover:text-[#335463] transition-colors shrink-0"
        >
          <span>查看全部</span>
          <fa-icon icon="arrow-right" class="text-xs" />
        </router-link>
      </div>

      <div v-if="isLoading" class="grid gap-4 sm:gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <div v-for="n in 5" :key="n" class="space-y-3">
          <div class="aspect-square rounded-2xl bg-[#F3F7F9] animate-pulse"></div>
          <div class="h-4 w-3/4 rounded bg-[#F3F7F9] animate-pulse"></div>
          <div class="h-4 w-1/3 rounded bg-[#F3F7F9] animate-pulse"></div>
        </div>
      </div>

      <div
        v-else-if="hotProducts.length === 0"
        class="rounded-2xl bg-[#F7F9FA] border border-[#EDF2F4] py-10 text-center text-sm text-[#8FA0AA]"
      >
        目前尚無熱門商品
      </div>

      <div v-else class="grid gap-4 sm:gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <product
          v-for="hotProduct in hotProducts"
          :key="hotProduct.id"
          :product="hotProduct"
          size="small"
          :favorite="true"
          :add-cart="false"
        />
      </div>
    </section>

    <!-- New Arrivals Section -->
    <section aria-label="新品上市">
      <div class="flex items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <span class="inline-block w-7 h-1 rounded-full bg-[#D9B99B] mb-2"></span>
          <h2 class="text-xl sm:text-2xl font-bold text-[#1C2B33] tracking-tight">新品上市</h2>
          <p class="text-xs sm:text-sm text-[#8FA0AA] mt-1">季節限定與最新手作口味</p>
        </div>
        <router-link
          to="/shop"
          class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#477182] hover:text-[#335463] transition-colors shrink-0"
        >
          <span>探索全部商品</span>
          <fa-icon icon="arrow-right" class="text-xs" />
        </router-link>
      </div>

      <div v-if="isLoading" class="grid gap-4 sm:gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <div v-for="n in 5" :key="n" class="space-y-3">
          <div class="aspect-square rounded-2xl bg-[#F3F7F9] animate-pulse"></div>
          <div class="h-4 w-3/4 rounded bg-[#F3F7F9] animate-pulse"></div>
          <div class="h-4 w-1/3 rounded bg-[#F3F7F9] animate-pulse"></div>
        </div>
      </div>

      <div
        v-else-if="newProducts.length === 0"
        class="rounded-2xl bg-[#F7F9FA] border border-[#EDF2F4] py-10 text-center text-sm text-[#8FA0AA]"
      >
        目前尚無新品上市
      </div>

      <div v-else class="grid gap-4 sm:gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <product
          v-for="newProduct in newProducts"
          :key="newProduct.id"
          :product="newProduct"
          size="small"
          :favorite="true"
          :add-cart="false"
        />
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import type { Category } from "@/types/category";
import type { ProductSimple } from "@/types/product";
import { getCategoryApi } from "@/request/category";
import { getHotProductsApi, getNewProductsApi } from "@/request/product";

import LazyImage from "@/components/lazyImage.vue";
import Product from "@/components/client/product.vue";

defineOptions({ name: "ClientHomePage" });

const categories = ref<Category[]>([]);
const hotProducts = ref<ProductSimple[]>([]);
const newProducts = ref<ProductSimple[]>([]);
const isLoading = ref(true);

const handleFetchData = async () => {
  isLoading.value = true;
  try {
    const [cats, hot, newest] = await Promise.all([getCategoryApi(), getHotProductsApi(), getNewProductsApi()]);
    categories.value = cats || [];
    hotProducts.value = hot || [];
    newProducts.value = newest || [];
  } catch (error) {
    console.error("Failed to fetch home data:", error);
  } finally {
    isLoading.value = false;
  }
};

handleFetchData();
</script>
