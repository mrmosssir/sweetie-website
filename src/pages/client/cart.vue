<template>
  <div>
    <router-link to="/shop" class="flex items-center gap-x-4 text-sm text-gray-700 cursor-pointer">
      <fa-icon icon="arrow-left" class="text-xs"></fa-icon>
      <span>繼續購物</span>
    </router-link>
    <p v-if="noticeMessage" class="mt-4 text-sm text-amber-700 bg-amber-50 border border-amber-200 px-4 py-2 rounded">
      {{ noticeMessage }}
    </p>
    <div class="flex flex-col gap-4 md:flex-row">
      <ul class="flex-1">
        <li class="grid grid-cols-4 text-gray-700 border-b border-gray-200 py-6">
          <div class="flex items-center gap-x-4 col-span-2">
            <input type="checkbox" class="w-3 h-3 cursor-pointer" v-model="allSelectValue" :disabled="availableProducts.length === 0" />
            <p class="text-center">商品資訊</p>
          </div>
          <p class="text-center">數量</p>
          <p class="text-center">單價</p>
        </li>
        <li v-if="cartProducts.length === 0" class="py-12 text-center text-sm text-gray-500">
          購物車目前是空的
        </li>
        <li v-for="item in cartProducts" :key="item.id" class="grid grid-cols-1 md:grid-cols-4 text-gray-700 border-b border-gray-200 py-6">
          <div class="flex items-center gap-x-4 col-span-1 md:col-span-2">
            <input
              type="checkbox"
              class="w-3 h-3 cursor-pointer disabled:cursor-not-allowed"
              v-model="item.selected"
              :disabled="item.stock <= 0"
            />
            <lazy-image
              :path="item.image"
              :width="200"
              :height="240"
              :alt="item.name"
              class="w-28 h-32 shrink-0 object-cover"
              :class="{ 'opacity-50': item.stock <= 0 }"
            />
            <div class="flex flex-col gap-y-2">
              <div class="flex items-center gap-x-2">
                <span class="text-sm text-gray-900">{{ item.name }}</span>
                <span v-if="item.stock <= 0" class="text-xs px-2 py-0.5 bg-red-100 text-red-600 rounded">目前無庫存</span>
              </div>
              <span class="text-sm text-gray-400 word-break">{{ item.description }}</span>
              <span v-if="item.stock > 0 && item.quantity > item.stock" class="text-xs text-red-500">
                庫存僅剩 {{ item.stock }} 件，請調整數量
              </span>
              <span class="inline md:hidden text-sm text-gray-700 mt-2">單價 : {{ item.price.toFixed(2) }}</span>
              <span class="inline md:hidden text-sm text-gray-700">數量 : {{ item.quantity }}</span>
              <span class="text-sm text-gray-700">小計 : ${{ item.total.toFixed(2) }}</span>
              <button
                type="button"
                class="text-xs text-red-500 text-left w-fit cursor-pointer hover:underline"
                @click="handleRemoveItem(item.id)"
              >
                移除
              </button>
            </div>
          </div>
          <div class="hidden md:flex justify-center items-center text-sm text-gray-700">
            {{ item.quantity }}
          </div>
          <div class="hidden md:flex justify-center items-center text-sm text-gray-700">${{ item.price.toFixed(2) }}</div>
        </li>
      </ul>
      <div class="flex flex-col gap-y-4 ml-auto w-full p-6 border border-gray-200 h-fit md:w-80">
        <div class="flex justify-between items-center">
          <span class="text-sm text-gray-700">商品總計</span>
          <span class="text-sm text-gray-700">${{ handleGetTotalPrice() }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-sm text-gray-700">優惠</span>
          <span class="text-sm text-gray-700">$0.00</span>
        </div>
        <div class="flex justify-between items-center border-t border-gray-200 pt-4">
          <span class="text-lg font-semibold text-black">總計</span>
          <span class="text-lg font-semibold text-black">${{ handleGetTotalPrice() }}</span>
        </div>
        <button class="bg-[#477182] text-white text-center py-3 mt-4 cursor-pointer" @click="handleSubmit">前往結帳</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onBeforeMount, computed } from "vue";
import { useRouter } from "vue-router";
import { useCartStore } from "@/stores/cart";
import type { Product } from "@/types/product";
import { getProductsIdsApi } from "@/request/product";
import LazyImage from "@/components/lazyImage.vue";

type ProductExtend = Product & {
  quantity: number;
  total: number;
  selected: boolean;
};

const router = useRouter();
const cartStore = useCartStore();

const cartProducts = ref<ProductExtend[]>([]);
const noticeMessage = ref("");

const availableProducts = computed(() => cartProducts.value.filter((item) => item.stock > 0));

const allSelectValue = computed({
  get: () => {
    if (availableProducts.value.length === 0) return false;
    return availableProducts.value.every((item) => item.selected);
  },
  set: (value: boolean) => {
    cartProducts.value.forEach((item) => {
      if (item.stock > 0) {
        item.selected = value;
      }
    });
  },
});

const handleGetProductsDetail = async () => {
  const productIds = cartStore.carts.map((item) => item.productId);
  if (productIds.length === 0) return;

  const products = await getProductsIdsApi(productIds);
  const returnedIds = new Set(products.map((p) => p.id));

  // 自動清理已下架或已刪除的商品
  const removedIds = productIds.filter((id) => !returnedIds.has(id));
  if (removedIds.length > 0) {
    removedIds.forEach((id) => cartStore.removeFromCart(id));
    noticeMessage.value = "部分商品已下架或不存在，已自動從購物車移除。";
  }

  cartProducts.value = products.map((item) => {
    const rawQty = cartStore.carts.find((cartItem) => cartItem.productId === item.id)?.quantity || 1;
    const quantity = item.stock > 0 ? Math.min(rawQty, item.stock) : rawQty;
    return {
      ...item,
      quantity,
      total: item.price * quantity,
      selected: false,
    };
  });
};

const handleRemoveItem = (id: string) => {
  cartStore.removeFromCart(id);
  cartProducts.value = cartProducts.value.filter((item) => item.id !== id);
};

const handleGetTotalPrice = () => {
  const selected = cartProducts.value.filter((item) => item.selected);
  return selected.reduce((acc, item) => acc + item.total, 0);
};

const handleSubmit = async () => {
  const selectedProducts = cartProducts.value.filter((item) => item.selected && item.stock > 0);
  if (selectedProducts.length === 0) {
    alert("請先勾選有庫存的商品再進行結帳");
    return;
  }
  const overStock = selectedProducts.find((item) => item.quantity > item.stock);
  if (overStock) {
    alert(`商品「${overStock.name}」庫存不足，目前僅剩 ${overStock.stock} 件`);
    return;
  }
  localStorage.setItem("cart-selected", JSON.stringify(selectedProducts));
  router.push({ path: "/order" });
};

onBeforeMount(() => {
  handleGetProductsDetail();
});
</script>
