<template>
  <div class="space-y-6">
    <breadcrumb :list="history" />

    <!-- Loading Skeleton -->
    <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
      <div class="md:col-span-6 aspect-square rounded-3xl bg-[#F3F7F9] animate-pulse"></div>
      <div class="md:col-span-6 space-y-4 py-2">
        <div class="h-4 w-24 rounded bg-[#F3F7F9] animate-pulse"></div>
        <div class="h-9 w-3/4 rounded bg-[#F3F7F9] animate-pulse"></div>
        <div class="h-16 w-full rounded bg-[#F3F7F9] animate-pulse"></div>
        <div class="h-8 w-36 rounded bg-[#F3F7F9] animate-pulse mt-6"></div>
        <div class="h-12 w-full rounded-full bg-[#F3F7F9] animate-pulse mt-8"></div>
      </div>
    </div>

    <!-- Not Found / Unpublished State -->
    <div
      v-else-if="notFound"
      class="rounded-3xl bg-[#F7F9FA] border border-[#E8EEF0] py-20 px-6 text-center"
    >
      <div class="w-14 h-14 rounded-full bg-white text-[#477182] shadow-xs flex items-center justify-center mx-auto mb-4">
        <fa-icon icon="cookie-bite" class="text-xl" />
      </div>
      <p class="text-lg font-semibold text-[#1C2B33]">此商品不存在或已下架</p>
      <p class="text-sm text-[#8FA0AA] mt-1.5">歡迎回到商品列表挑選其他手作甜點。</p>
      <router-link
        to="/shop"
        class="inline-flex items-center gap-2 mt-6 bg-[#477182] hover:bg-[#365867] text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
      >
        <fa-icon icon="arrow-left" class="text-xs" />
        <span>返回商品列表</span>
      </router-link>
    </div>

    <!-- Product Detail -->
    <div v-else-if="product.id" class="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
      <!-- Product Image -->
      <div class="md:col-span-6 relative rounded-3xl overflow-hidden bg-[#F5F8F9] shadow-[0_8px_30px_rgba(28,43,51,0.06)]">
        <lazy-image
          :path="product.image"
          :width="900"
          :height="900"
          class="w-full aspect-square object-cover"
          :class="{ 'opacity-65 grayscale-[20%]': isOutOfStock }"
          :alt="product.name"
        />
        <span
          v-if="isOutOfStock"
          class="absolute top-4 left-4 bg-[#1C2B33]/85 backdrop-blur-xs text-white text-xs font-semibold px-3.5 py-1.5 rounded-full"
        >
          已售完
        </span>
      </div>

      <!-- Product Info -->
      <div class="md:col-span-6 flex flex-col">
        <div class="flex flex-wrap items-center gap-2">
          <span v-if="product.category" class="px-3 py-1 rounded-full bg-[#F3F7F9] text-[#477182] text-xs font-semibold">
            {{ product.category }}
          </span>
          <span v-if="product.isHot" class="px-3 py-1 rounded-full bg-[#477182]/10 border border-[#477182]/30 text-[#477182] text-xs font-semibold">
            熱門精選
          </span>
          <span v-if="product.isNew" class="px-3 py-1 rounded-full bg-[#D9B99B]/20 border border-[#D9B99B] text-[#A67C52] text-xs font-semibold">
            新品上市
          </span>
        </div>

        <h1 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1C2B33] tracking-tight mt-3 leading-tight">
          {{ product.name }}
        </h1>

        <div class="mt-3">
          <rating :rate="product.rating" />
        </div>

        <p v-if="product.content" class="text-sm sm:text-base text-[#5A6B75] leading-relaxed mt-4">
          {{ product.content }}
        </p>

        <hr class="my-6 border-0 border-t border-[#E8EEF0]" />

        <!-- Price Block -->
        <div class="flex items-baseline gap-3 tabular-nums">
          <span class="text-3xl font-bold text-[#477182]">{{ formatPrice(product.price) }}</span>
          <span v-if="product.unit" class="text-sm text-[#8FA0AA]">/ {{ product.unit }}</span>
          <span
            v-if="product.originPrice && product.originPrice > product.price"
            class="text-sm text-[#94A3AD] line-through"
          >
            {{ formatPrice(product.originPrice) }}
          </span>
        </div>
        <p v-if="product.description" class="text-sm text-[#5A6B75] mt-2 leading-relaxed">
          {{ product.description }}
        </p>

        <hr class="my-6 border-0 border-t border-[#E8EEF0]" />

        <!-- Quantity, Stock & Favorite Row -->
        <div class="flex flex-wrap items-center gap-4">
          <div
            class="w-36 h-11 flex items-center bg-[#F4F7F9] rounded-full overflow-hidden text-[#1C2B33] border border-[#E5ECEF]"
            :class="{ 'opacity-50': isOutOfStock }"
          >
            <button
              type="button"
              aria-label="減少數量"
              class="w-11 h-full flex items-center justify-center text-lg cursor-pointer hover:bg-[#E7EFF2] transition-colors disabled:cursor-not-allowed"
              :disabled="isOutOfStock || quantity <= 1"
              @click="handleChangeQuantity(-1)"
            >
              −
            </button>
            <input
              type="text"
              aria-label="購買數量"
              class="flex-1 w-8 text-center bg-transparent outline-none text-sm font-semibold tabular-nums"
              :value="isOutOfStock ? 0 : quantity"
              readonly
            />
            <button
              type="button"
              aria-label="增加數量"
              class="w-11 h-full flex items-center justify-center text-lg cursor-pointer hover:bg-[#E7EFF2] transition-colors disabled:cursor-not-allowed"
              :disabled="isOutOfStock || quantity >= product.stock"
              @click="handleChangeQuantity(1)"
            >
              +
            </button>
          </div>

          <span
            v-if="isOutOfStock"
            class="inline-flex items-center px-3 py-1 rounded-full bg-[#FDECEF] text-[#CF3E4B] text-xs font-semibold"
          >
            目前無庫存
          </span>
          <span
            v-else
            class="text-xs sm:text-sm text-[#5A6B75] tabular-nums"
          >
            庫存剩餘
            <span class="font-bold text-[#A67C52] ml-0.5">{{ product.stock }}</span>
            {{ product.unit || "件" }}
          </span>

          <button
            type="button"
            :aria-label="favorite ? '取消收藏' : '加入收藏'"
            class="w-11 h-11 rounded-full border border-[#E5ECEF] hover:border-[#E05263]/40 hover:bg-[#FFF5F6] flex items-center justify-center cursor-pointer ml-auto transition-all active:scale-95"
            @click="handleFavorite"
          >
            <fa-icon
              :icon="[favorite ? 'fas' : 'far', 'heart']"
              class="text-lg transition-colors"
              :class="favorite ? 'text-[#E05263]' : 'text-[#5A6B75]'"
            />
          </button>
        </div>

        <!-- Primary Action Buttons -->
        <div class="flex flex-col sm:flex-row gap-3 mt-7">
          <button
            type="button"
            :disabled="isOutOfStock"
            class="flex-1 h-12 rounded-full bg-[#477182] hover:bg-[#365867] active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer disabled:bg-[#DCE4E8] disabled:text-[#8FA0AA] disabled:cursor-not-allowed shadow-[0_6px_18px_rgba(71,113,130,0.22)]"
            @click="handleBuyNow"
          >
            {{ isOutOfStock ? "目前無庫存" : "立即購買" }}
          </button>
          <button
            type="button"
            :disabled="isOutOfStock"
            class="flex-1 h-12 rounded-full bg-white hover:bg-[#F4F7F9] active:scale-[0.99] text-[#477182] border border-[#477182] text-sm font-semibold transition-all cursor-pointer disabled:border-[#DCE4E8] disabled:text-[#94A3AD] disabled:cursor-not-allowed flex items-center justify-center gap-2"
            @click="handleAddToCart"
          >
            <fa-icon v-if="!isOutOfStock" icon="cart-shopping" class="text-xs" />
            <span>{{ isOutOfStock ? "已售完" : "加入購物車" }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import type { Product } from "@/types/product";
import { getProductDetail } from "@/request/product";
import { useCartStore } from "@/stores/cart";
import { useProductStore } from "@/stores/product";
import { useToast } from "@/composables/useToast";
import { formatPrice } from "@/utils/format";

import LazyImage from "@/components/lazyImage.vue";
import Breadcrumb from "@/components/client/breadcrumb.vue";
import Rating from "@/components/client/rating.vue";

defineOptions({ name: "ClientProductPage" });

const route = useRoute();
const router = useRouter();

const cartStore = useCartStore();
const productStore = useProductStore();
const toast = useToast();

const product = ref<Product>({} as Product);
const isLoading = ref(true);
const notFound = ref(false);
const quantity = ref(1);

const isOutOfStock = computed(() => (product.value.stock ?? 0) <= 0);

const history = computed(() => [
  { name: "首頁", path: "/" },
  { name: "全部商品", path: "/shop" },
  { name: product.value.name || (notFound.value ? "商品不存在" : "載入中..."), path: "" },
]);

const favorite = computed(() => productStore.favorites.includes(product.value.id));

const handleFavorite = () => {
  if (!product.value.id) return;
  if (favorite.value) {
    productStore.removeFavorites(product.value.id);
    toast.info("已從收藏移除");
  } else {
    productStore.addFavorites(product.value.id);
    toast.success("已加入收藏");
  }
};

const handleGetProductDetail = async (id: string) => {
  isLoading.value = true;
  notFound.value = false;
  quantity.value = 1;
  try {
    product.value = await getProductDetail(id);
  } catch (error) {
    console.error("Failed to fetch product detail:", error);
    notFound.value = true;
  } finally {
    isLoading.value = false;
  }
};

const handleChangeQuantity = (val: number) => {
  if (isOutOfStock.value) return;
  quantity.value = Math.min(product.value.stock, Math.max(1, quantity.value + val));
};

const handleAddToCart = () => {
  if (isOutOfStock.value) return;
  cartStore.addToCart(product.value.id, quantity.value);
  toast.success(`已將 ${quantity.value} 件「${product.value.name}」加入購物車`);
};

const handleBuyNow = () => {
  if (isOutOfStock.value) return;
  cartStore.addToCart(product.value.id, quantity.value);
  router.push("/cart");
};

watch(
  () => route.params.id,
  (id) => {
    if (typeof id === "string" && id) {
      handleGetProductDetail(id);
    }
  },
  { immediate: true },
);
</script>
