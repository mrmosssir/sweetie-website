<template>
  <div class="space-y-6">
    <CheckoutSteps :current="1" />

    <div class="flex items-center justify-between">
      <router-link
        to="/shop"
        class="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#5A6B75] hover:text-[#477182] transition-colors"
      >
        <fa-icon icon="arrow-left" class="text-xs" />
        <span>繼續購物</span>
      </router-link>
      <span v-if="cartProducts.length > 0" class="text-xs text-[#8FA0AA] tabular-nums">
        購物車共 {{ cartProducts.length }} 項商品
      </span>
    </div>

    <div
      v-if="noticeMessage"
      role="status"
      class="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#FEF4EA] border border-[#F6D9BD] text-[#9A5518] text-xs sm:text-sm"
    >
      <fa-icon icon="triangle-exclamation" class="shrink-0" />
      <span>{{ noticeMessage }}</span>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="isLoading" class="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div class="lg:col-span-8 space-y-4">
        <div v-for="n in 3" :key="n" class="h-28 rounded-2xl bg-[#F4F7F9] animate-pulse"></div>
      </div>
      <div class="lg:col-span-4 h-64 rounded-2xl bg-[#F4F7F9] animate-pulse"></div>
    </div>

    <!-- Empty Cart State -->
    <div
      v-else-if="cartProducts.length === 0"
      class="rounded-3xl bg-[#F7F9FA] border border-[#E8EEF0] py-20 px-6 text-center"
    >
      <div class="w-16 h-16 rounded-full bg-white text-[#477182] shadow-xs flex items-center justify-center mx-auto mb-4">
        <fa-icon icon="cart-shopping" class="text-2xl" />
      </div>
      <p class="text-lg font-semibold text-[#1C2B33]">購物車目前是空的</p>
      <p class="text-sm text-[#8FA0AA] mt-1.5">快去挑選幾款喜歡的手作甜點吧！</p>
      <router-link
        to="/shop"
        class="inline-flex items-center gap-2 mt-6 bg-[#477182] hover:bg-[#365867] text-white text-sm font-semibold px-7 py-3 rounded-full transition-colors"
      >
        <span>前往選購商品</span>
        <fa-icon icon="arrow-right" class="text-xs" />
      </router-link>
    </div>

    <!-- Cart Content -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Left: Item List -->
      <div class="lg:col-span-8 rounded-2xl border border-[#E8EEF0] bg-white overflow-hidden">
        <!-- Select All Bar -->
        <div class="flex items-center justify-between px-5 py-3.5 bg-[#F7F9FA] border-b border-[#E8EEF0]">
          <label class="inline-flex items-center gap-3 text-sm font-semibold text-[#1C2B33] cursor-pointer select-none">
            <input
              v-model="allSelectValue"
              type="checkbox"
              :disabled="availableProducts.length === 0"
              class="w-4 h-4 accent-[#477182] cursor-pointer rounded"
            />
            <span>全選有庫存商品（{{ selectedCount }} / {{ availableProducts.length }}）</span>
          </label>
        </div>

        <ul class="divide-y divide-[#EDF2F4]">
          <li v-for="item in cartProducts" :key="item.id" class="p-4 sm:p-5 flex gap-3.5 sm:gap-4 items-start sm:items-center">
            <input
              v-model="item.selected"
              type="checkbox"
              :disabled="item.stock <= 0"
              :aria-label="`勾選 ${item.name}`"
              class="w-4 h-4 accent-[#477182] mt-1 sm:mt-0 cursor-pointer disabled:cursor-not-allowed shrink-0"
            />

            <router-link :to="`/product/${item.id}`" class="shrink-0">
              <lazy-image
                :path="item.image"
                :width="200"
                :height="200"
                :alt="item.name"
                class="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover bg-[#F5F8F9]"
                :class="{ 'opacity-50 grayscale-[20%]': item.stock <= 0 }"
              />
            </router-link>

            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <router-link
                  :to="`/product/${item.id}`"
                  class="text-sm sm:text-base font-semibold text-[#1C2B33] hover:text-[#477182] transition-colors truncate"
                >
                  {{ item.name }}
                </router-link>
                <span v-if="item.stock <= 0" class="text-[11px] font-semibold px-2 py-0.5 bg-[#FDECEF] text-[#CF3E4B] rounded-full">
                  目前無庫存
                </span>
              </div>

              <p v-if="item.description" class="text-xs text-[#8FA0AA] mt-1 line-clamp-1">
                {{ item.description }}
              </p>

              <p class="text-xs text-[#5A6B75] mt-1.5 tabular-nums">
                單價 {{ formatPrice(item.price) }}
                <span v-if="item.stock > 0" class="text-[#8FA0AA] ml-2">（庫存 {{ item.stock }}）</span>
              </p>

              <!-- Quantity Stepper & Subtotal Row -->
              <div class="flex flex-wrap items-center justify-between gap-3 mt-3">
                <div
                  class="inline-flex items-center h-8 rounded-full bg-[#F4F7F9] border border-[#E5ECEF] overflow-hidden"
                  :class="{ 'opacity-50': item.stock <= 0 }"
                >
                  <button
                    type="button"
                    aria-label="減少數量"
                    class="w-8 h-full text-sm text-[#455660] hover:bg-[#E7EFF2] cursor-pointer disabled:cursor-not-allowed"
                    :disabled="item.stock <= 0 || item.quantity <= 1"
                    @click="handleUpdateQty(item, -1)"
                  >
                    −
                  </button>
                  <span class="w-8 text-center text-xs font-semibold text-[#1C2B33] tabular-nums">
                    {{ item.quantity }}
                  </span>
                  <button
                    type="button"
                    aria-label="增加數量"
                    class="w-8 h-full text-sm text-[#455660] hover:bg-[#E7EFF2] cursor-pointer disabled:cursor-not-allowed"
                    :disabled="item.stock <= 0 || item.quantity >= item.stock"
                    @click="handleUpdateQty(item, 1)"
                  >
                    +
                  </button>
                </div>

                <div class="flex items-center gap-4">
                  <span class="text-sm sm:text-base font-bold text-[#477182] tabular-nums">
                    {{ formatPrice(item.total) }}
                  </span>
                  <button
                    type="button"
                    aria-label="移除商品"
                    class="text-xs text-[#94A3AD] hover:text-[#CF3E4B] cursor-pointer transition-colors p-1"
                    @click="handleRemoveItem(item.id)"
                  >
                    <fa-icon icon="trash" />
                  </button>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <!-- Right: Order Summary -->
      <aside class="lg:col-span-4 rounded-2xl bg-[#F7F9FA] border border-[#E8EEF0] p-6 space-y-4 lg:sticky lg:top-24">
        <h2 class="text-base font-bold text-[#1C2B33]">結帳摘要</h2>

        <div class="space-y-2.5 text-sm">
          <div class="flex justify-between items-center text-[#5A6B75]">
            <span>已選商品</span>
            <span class="font-medium text-[#1C2B33] tabular-nums">{{ selectedCount }} 項</span>
          </div>
          <div class="flex justify-between items-center text-[#5A6B75]">
            <span>商品小計</span>
            <span class="font-medium text-[#1C2B33] tabular-nums">{{ formatPrice(selectedTotalPrice) }}</span>
          </div>
          <div class="flex justify-between items-center text-[#5A6B75]">
            <span>優惠折抵</span>
            <span class="font-medium text-[#1C2B33] tabular-nums">$0</span>
          </div>
        </div>

        <div class="flex justify-between items-baseline border-t border-[#E2ECEF] pt-4">
          <span class="text-sm font-semibold text-[#1C2B33]">應付總計</span>
          <span class="text-2xl font-bold text-[#477182] tabular-nums">{{ formatPrice(selectedTotalPrice) }}</span>
        </div>

        <button
          type="button"
          :disabled="selectedCount === 0"
          class="w-full h-12 rounded-full bg-[#477182] hover:bg-[#365867] active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer disabled:bg-[#DCE4E8] disabled:text-[#8FA0AA] disabled:cursor-not-allowed shadow-[0_6px_18px_rgba(71,113,130,0.22)]"
          @click="handleSubmit"
        >
          前往結帳（{{ selectedCount }}）
        </button>
      </aside>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onBeforeMount, computed } from "vue";
import { useRouter } from "vue-router";
import { useCartStore } from "@/stores/cart";
import { useToast } from "@/composables/useToast";
import type { Product } from "@/types/product";
import { getProductsIdsApi } from "@/request/product";
import { formatPrice } from "@/utils/format";
import LazyImage from "@/components/lazyImage.vue";
import CheckoutSteps from "@/components/client/checkoutSteps.vue";

defineOptions({ name: "ClientCartPage" });

type ProductExtend = Product & {
  quantity: number;
  total: number;
  selected: boolean;
};

const router = useRouter();
const cartStore = useCartStore();
const toast = useToast();

const cartProducts = ref<ProductExtend[]>([]);
const noticeMessage = ref("");
const isLoading = ref(true);

const availableProducts = computed(() => cartProducts.value.filter((item) => item.stock > 0));
const selectedProducts = computed(() => cartProducts.value.filter((item) => item.selected && item.stock > 0));
const selectedCount = computed(() => selectedProducts.value.length);
const selectedTotalPrice = computed(() => selectedProducts.value.reduce((acc, item) => acc + item.total, 0));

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
  isLoading.value = true;
  try {
    const productIds = cartStore.carts.map((item) => item.productId);
    if (productIds.length === 0) {
      cartProducts.value = [];
      return;
    }

    const products = await getProductsIdsApi(productIds);
    const returnedIds = new Set(products.map((p) => p.id));

    const removedIds = productIds.filter((id) => !returnedIds.has(id));
    if (removedIds.length > 0) {
      removedIds.forEach((id) => cartStore.removeFromCart(id));
      noticeMessage.value = "部分商品已下架或不存在，已自動從購物車移除。";
    }

    cartProducts.value = products.map((item) => {
      const rawQty = cartStore.carts.find((cartItem) => cartItem.productId === item.id)?.quantity || 1;
      const quantity = item.stock > 0 ? Math.min(rawQty, item.stock) : rawQty;
      if (item.stock > 0 && quantity !== rawQty) {
        cartStore.updateQuantity(item.id, quantity);
      }
      return {
        ...item,
        quantity,
        total: item.price * quantity,
        selected: item.stock > 0,
      };
    });
  } catch (error) {
    console.error("Failed to fetch cart products:", error);
    toast.error("載入購物車資料失敗");
  } finally {
    isLoading.value = false;
  }
};

const handleUpdateQty = (item: ProductExtend, delta: number) => {
  if (item.stock <= 0) return;
  const nextQty = Math.min(item.stock, Math.max(1, item.quantity + delta));
  if (nextQty === item.quantity) return;
  item.quantity = nextQty;
  item.total = item.price * nextQty;
  cartStore.updateQuantity(item.id, nextQty);
};

const handleRemoveItem = (id: string) => {
  cartStore.removeFromCart(id);
  cartProducts.value = cartProducts.value.filter((item) => item.id !== id);
  toast.info("已從購物車移除商品");
};

const handleSubmit = () => {
  if (selectedProducts.value.length === 0) {
    toast.error("請先勾選有庫存的商品再進行結帳");
    return;
  }
  const overStock = selectedProducts.value.find((item) => item.quantity > item.stock);
  if (overStock) {
    toast.error(`商品「${overStock.name}」庫存不足，目前僅剩 ${overStock.stock} 件`);
    return;
  }
  localStorage.setItem("cart-selected", JSON.stringify(selectedProducts.value));
  router.push({ path: "/order" });
};

onBeforeMount(() => {
  handleGetProductsDetail();
});
</script>
