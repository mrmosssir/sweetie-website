<template>
  <div class="w-full max-w-64 mx-auto">
    <div class="relative w-full aspect-square">
      <lazy-image
        :path="product.image"
        :width="300"
        :height="300"
        class="w-full h-full object-cover cursor-pointer"
        :class="{ 'opacity-60': isOutOfStock }"
        :alt="product.name"
        @click="handleClickProduct"
      />
      <span
        v-if="isOutOfStock"
        class="absolute top-3 left-3 bg-gray-900/75 text-white text-xs px-2 py-1 rounded z-10"
      >
        已售完
      </span>
      <button
        v-if="favorite"
        class="absolute top-3 right-3 bg-white w-9 h-9 rounded-full flex items-center justify-center cursor-pointer z-10"
        @click="handleFavorite(isFavorite)"
      >
        <fa-icon :icon="[isFavorite ? 'fas' : 'far', 'heart']" class="text-lg text-gray-500"></fa-icon>
      </button>
    </div>
    <p class="block text-xs text-black mt-2">{{ product.name }}</p>
    <p class="flex items-center gap-x-0.5 mt-1">
      <span class="text-xs font-bold text-[#477182]">$</span>
      <span class="text-xl font-black text-[#477182]">{{ product.price.toFixed(2) }}</span>
    </p>
    <p v-if="product.originPrice" class="text-xs text-gray-400 mt-1">一般售價：${{ product.originPrice.toFixed(2) }}</p>
    <button
      v-if="addCart"
      :disabled="isOutOfStock"
      class="px-2 py-0.5 mt-2 text-sm"
      :class="isOutOfStock ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gray-200 text-gray-700 cursor-pointer'"
      @click="cartStore.addToCart(product.id)"
    >
      {{ isOutOfStock ? "目前無庫存" : "加入購物車" }}
    </button>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { useRouter } from "vue-router";

import { useCartStore } from "@/stores/cart";
import { useProductStore } from "@/stores/product";
import type { ProductSimple } from "@/types/product";

import LazyImage from "../lazyImage.vue";

defineOptions({
  name: "ProductComponent",
});

const props = withDefaults(
  defineProps<{
    product: ProductSimple;
    size?: "small" | "medium";
    favorite?: boolean;
    addCart?: boolean;
  }>(),
  {
    size: "medium",
    favorite: true,
    addCart: true,
  },
);

const router = useRouter();

const cartStore = useCartStore();
const productStore = useProductStore();

const isFavorite = computed(() => productStore.favorites.includes(props.product.id));
const isOutOfStock = computed(() => (props.product.stock ?? 0) <= 0);

const handleFavorite = (isFavorite: boolean) => {
  !isFavorite ? productStore.addFavorites(props.product.id) : productStore.removeFavorites(props.product.id);
};

const handleClickProduct = () => {
  router.push(`/product/${props.product.id}`);
};
</script>

<style></style>
