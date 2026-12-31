<template>
  <article class="group flex flex-col w-full">
    <div
      class="relative w-full aspect-square rounded-2xl overflow-hidden bg-[#F5F8F9] cursor-pointer"
      @click="handleClickProduct"
    >
      <lazy-image
        :path="product.image"
        :width="400"
        :height="400"
        class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        :class="{ 'opacity-60 grayscale-[20%]': isOutOfStock }"
        :alt="product.name"
      />

      <span
        v-if="isOutOfStock"
        class="absolute top-3 left-3 bg-[#1C2B33]/80 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-full z-10"
      >
        已售完
      </span>

      <button
        v-if="favorite"
        type="button"
        :aria-label="isFavorite ? '取消收藏' : '加入收藏'"
        class="absolute top-3 right-3 bg-white/90 hover:bg-white w-9 h-9 rounded-full flex items-center justify-center cursor-pointer z-10 shadow-sm transition-transform active:scale-90"
        @click.stop="handleFavorite"
      >
        <fa-icon
          :icon="[isFavorite ? 'fas' : 'far', 'heart']"
          class="text-base transition-colors"
          :class="isFavorite ? 'text-[#E05263]' : 'text-[#5A6B75]'"
        />
      </button>
    </div>

    <div class="pt-3 flex flex-col flex-1">
      <h3
        class="text-sm font-medium text-[#1C2B33] group-hover:text-[#477182] transition-colors line-clamp-2 leading-snug cursor-pointer"
        @click="handleClickProduct"
      >
        {{ product.name }}
      </h3>

      <div class="flex items-baseline gap-2 mt-1.5 tabular-nums">
        <span class="text-lg font-bold text-[#477182]">{{ formatPrice(product.price) }}</span>
        <span
          v-if="product.originPrice && product.originPrice > product.price"
          class="text-xs text-[#94A3AD] line-through"
        >
          {{ formatPrice(product.originPrice) }}
        </span>
      </div>

      <button
        v-if="addCart"
        type="button"
        :disabled="isOutOfStock"
        class="mt-3 w-full h-9 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
        :class="
          isOutOfStock
            ? 'bg-[#F3F6F8] text-[#94A3AD] cursor-not-allowed'
            : 'bg-[#F3F7F9] hover:bg-[#477182] text-[#477182] hover:text-white cursor-pointer active:scale-[0.98]'
        "
        @click="handleAddToCart"
      >
        <fa-icon v-if="!isOutOfStock" icon="cart-shopping" class="text-[11px]" />
        <span>{{ isOutOfStock ? "目前無庫存" : "加入購物車" }}</span>
      </button>
    </div>
  </article>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { useRouter } from "vue-router";

import { useCartStore } from "@/stores/cart";
import { useProductStore } from "@/stores/product";
import { useToast } from "@/composables/useToast";
import type { ProductSimple } from "@/types/product";
import { formatPrice } from "@/utils/format";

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
const toast = useToast();

const isFavorite = computed(() => productStore.favorites.includes(props.product.id));
const isOutOfStock = computed(() => (props.product.stock ?? 0) <= 0);

const handleFavorite = () => {
  if (isFavorite.value) {
    productStore.removeFavorites(props.product.id);
    toast.info("已從收藏移除");
  } else {
    productStore.addFavorites(props.product.id);
    toast.success("已加入收藏");
  }
};

const handleAddToCart = () => {
  if (isOutOfStock.value) return;
  cartStore.addToCart(props.product.id, 1);
  toast.success(`已將「${props.product.name}」加入購物車`);
};

const handleClickProduct = () => {
  router.push(`/product/${props.product.id}`);
};
</script>
