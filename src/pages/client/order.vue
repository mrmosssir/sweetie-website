<template>
  <div class="space-y-6">
    <CheckoutSteps :current="submittedOrder ? 3 : 2" />

    <!-- Step 3: Order Confirmed Card -->
    <div
      v-if="submittedOrder"
      class="max-w-xl mx-auto rounded-3xl bg-white border border-[#E8EEF0] shadow-[0_12px_36px_rgba(28,43,51,0.06)] p-6 sm:p-10 text-center"
    >
      <div class="w-16 h-16 rounded-full bg-[#E6F7F1] text-[#1A8F6B] flex items-center justify-center mx-auto">
        <fa-icon icon="circle-check" class="text-3xl" />
      </div>

      <h1 class="text-2xl font-bold text-[#1C2B33] mt-5">感謝您的訂購！</h1>
      <p class="text-sm text-[#5A6B75] mt-2 leading-relaxed">
        我們已收到您的訂單，請妥善保存以下訂單編號，日後可使用「訂單編號」與「電子郵件」查詢訂單進度。
      </p>

      <div class="mt-6 rounded-2xl bg-[#F7F9FA] border border-[#E5ECEF] p-5 text-left space-y-3">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-[#8FA0AA]">訂單編號</span>
          <div class="flex items-center gap-2">
            <span class="text-sm font-mono font-bold text-[#477182]">{{ submittedOrder.id }}</span>
            <button
              type="button"
              title="複製訂單編號"
              class="h-7 px-2.5 rounded-lg bg-white border border-[#DCE5E9] hover:border-[#477182] text-xs font-medium text-[#477182] flex items-center gap-1 cursor-pointer transition-colors"
              @click="handleCopyOrderId"
            >
              <fa-icon icon="copy" class="text-[11px]" />
              <span>複製</span>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span class="text-[#8FA0AA]">訂購人</span>
          <span class="font-medium text-[#1C2B33]">{{ submittedOrder.name }}</span>
        </div>

        <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span class="text-[#8FA0AA]">電子郵件</span>
          <span class="font-medium text-[#1C2B33]">{{ submittedOrder.mail }}</span>
        </div>

        <div class="flex items-center justify-between gap-2 pt-3 border-t border-[#E5ECEF]">
          <span class="text-sm font-semibold text-[#1C2B33]">訂單總金額</span>
          <span class="text-xl font-bold text-[#477182] tabular-nums">{{ formatPrice(submittedOrder.totalPrice) }}</span>
        </div>
      </div>

      <div class="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
        <router-link
          :to="{ path: '/order/history', query: { id: submittedOrder.id, mail: submittedOrder.mail } }"
          class="w-full sm:w-auto px-6 h-11 rounded-full bg-[#477182] hover:bg-[#365867] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <span>查看訂單狀態</span>
          <fa-icon icon="arrow-right" class="text-xs" />
        </router-link>
        <router-link
          to="/"
          class="w-full sm:w-auto px-6 h-11 rounded-full bg-white hover:bg-[#F4F7F9] text-[#477182] border border-[#DCE5E9] text-sm font-semibold inline-flex items-center justify-center transition-colors"
        >
          返回首頁
        </router-link>
      </div>
    </div>

    <!-- Step 2: Order Checkout Form -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Left: Customer Info Form -->
      <div class="lg:col-span-7 rounded-2xl border border-[#E8EEF0] bg-white p-6 sm:p-8">
        <h1 class="text-2xl font-bold text-[#1C2B33] tracking-tight">填寫訂購資料</h1>
        <p class="text-xs sm:text-sm text-[#8FA0AA] mt-1.5">
          請確認購買品項並填寫正確的電子郵件，以便後續查詢訂單進度。
        </p>

        <div
          v-if="errorMessage"
          role="alert"
          class="mt-5 flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#FDECEF] border border-[#F7C5CE] text-[#A82734] text-sm"
        >
          <fa-icon icon="circle-exclamation" class="mt-0.5 shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

        <form class="mt-6 space-y-4" @submit.prevent="handleSubmit">
          <base-input v-model="form.name" label="訂購人姓名" placeholder="請輸入您的姓名" required />
          <base-input
            v-model="form.mail"
            label="電子郵件"
            type="email"
            placeholder="example@email.com（查詢訂單使用）"
            required
          />
          <base-input
            v-model="form.note"
            label="訂單備註（選填）"
            placeholder="例如：預計取貨時間、客製需求或備註事項"
            multiline
          />

          <div class="pt-3 flex flex-col sm:flex-row items-center gap-3">
            <router-link
              to="/cart"
              class="w-full sm:w-auto px-6 h-12 rounded-full bg-[#F4F7F9] hover:bg-[#E7EFF2] text-[#5A6B75] text-sm font-semibold inline-flex items-center justify-center transition-colors"
            >
              返回購物車
            </router-link>
            <button
              type="submit"
              :disabled="isSubmitting"
              class="w-full sm:flex-1 h-12 rounded-full bg-[#477182] hover:bg-[#365867] active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(71,113,130,0.22)]"
            >
              <fa-icon v-if="isSubmitting" icon="spinner" class="animate-spin text-xs" />
              <span>{{ isSubmitting ? "正在建立訂單..." : `確認送出訂單（${formatPrice(totalPrice)}）` }}</span>
            </button>
          </div>
        </form>
      </div>

      <!-- Right: Selected Items Summary -->
      <aside class="lg:col-span-5 rounded-2xl bg-[#F7F9FA] border border-[#E8EEF0] p-6 space-y-5 lg:sticky lg:top-24">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-bold text-[#1C2B33]">訂購商品明細</h2>
          <span class="text-xs text-[#8FA0AA] tabular-nums">共 {{ products.length }} 項</span>
        </div>

        <ul class="divide-y divide-[#E5ECEF]">
          <li v-for="item in products" :key="item.id" class="py-3.5 first:pt-0 flex items-center gap-3.5">
            <lazy-image
              :path="item.image"
              :width="160"
              :height="160"
              :alt="item.name"
              class="w-16 h-16 rounded-xl shrink-0 object-cover bg-white"
            />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-[#1C2B33] truncate">{{ item.name }}</p>
              <p class="text-xs text-[#8FA0AA] mt-0.5 tabular-nums">
                {{ formatPrice(item.price) }} × {{ item.quantity }} {{ item.unit }}
              </p>
            </div>
            <span class="text-sm font-bold text-[#1C2B33] tabular-nums shrink-0">
              {{ formatPrice(item.total) }}
            </span>
          </li>
        </ul>

        <div class="space-y-2 pt-3 border-t border-[#E2ECEF] text-sm">
          <div class="flex justify-between text-[#5A6B75]">
            <span>商品總計</span>
            <span class="tabular-nums">{{ formatPrice(totalPrice) }}</span>
          </div>
          <div class="flex justify-between text-[#5A6B75]">
            <span>優惠折抵</span>
            <span class="tabular-nums">$0</span>
          </div>
        </div>

        <div class="flex justify-between items-baseline pt-3 border-t border-[#E2ECEF]">
          <span class="text-sm font-semibold text-[#1C2B33]">訂單總金額</span>
          <span class="text-2xl font-bold text-[#477182] tabular-nums">{{ formatPrice(totalPrice) }}</span>
        </div>
      </aside>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onBeforeMount } from "vue";
import { useRouter } from "vue-router";
import type { Product } from "@/types/product";
import { createOrderApi } from "@/request/order";
import { useCartStore } from "@/stores/cart";
import { useToast } from "@/composables/useToast";
import { formatPrice } from "@/utils/format";
import BaseInput from "@/components/client/input.vue";
import LazyImage from "@/components/lazyImage.vue";
import CheckoutSteps from "@/components/client/checkoutSteps.vue";

defineOptions({ name: "ClientOrderPage" });

type ProductExtend = Product & {
  quantity: number;
  total: number;
  selected: boolean;
};

type Cart = {
  productId: string;
  quantity: number;
};

type SubmittedOrderSummary = {
  id: string;
  name: string;
  mail: string;
  totalPrice: number;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const router = useRouter();
const cartStore = useCartStore();
const toast = useToast();

const form = ref({
  name: "",
  mail: "",
  note: "",
});

const products = ref<ProductExtend[]>([]);
const isSubmitting = ref(false);
const errorMessage = ref("");
const submittedOrder = ref<SubmittedOrderSummary | null>(null);

const totalPrice = computed(() => products.value.reduce((acc, item) => acc + item.total, 0));

const handleCopyOrderId = async () => {
  if (!submittedOrder.value?.id) return;
  try {
    await navigator.clipboard.writeText(submittedOrder.value.id);
    toast.success("已複製訂單編號");
  } catch {
    toast.info(`訂單編號：${submittedOrder.value.id}`);
  }
};

const handleSubmit = async () => {
  errorMessage.value = "";
  const name = form.value.name.trim();
  const mail = form.value.mail.trim();
  const note = form.value.note.trim();

  if (!name || !mail) {
    errorMessage.value = "請填寫完整的姓名與電子郵件";
    return;
  }
  if (!EMAIL_PATTERN.test(mail)) {
    errorMessage.value = "請輸入正確格式的電子郵件";
    return;
  }

  isSubmitting.value = true;
  try {
    const response = await createOrderApi({
      name,
      mail,
      ...(note ? { note } : {}),
      products: products.value.map((item) => ({
        product_id: item.id,
        count: item.quantity,
      })),
    });

    if (response.code !== 0) {
      errorMessage.value = response.message || "訂單建立失敗，請稍後再試";
      return;
    }

    localStorage.removeItem("cart-selected");

    const cart: Cart[] = JSON.parse(localStorage.getItem("cart") || "[]");
    const reserveCart = cart.filter((item: Cart) => !products.value.find((product) => product.id === item.productId));
    localStorage.setItem("cart", JSON.stringify(reserveCart));
    cartStore.initCart();

    submittedOrder.value = {
      id: response.data?.id || "",
      name,
      mail,
      totalPrice: response.data?.total_price ?? totalPrice.value,
    };
    toast.success("訂單已成功建立！");
  } catch (error: any) {
    errorMessage.value = error?.response?.data?.message || "訂單建立失敗，請稍後再試";
  } finally {
    isSubmitting.value = false;
  }
};

onBeforeMount(() => {
  products.value = JSON.parse(localStorage.getItem("cart-selected") || "[]");
  if (!products.value.length) router.push({ path: "/cart" });
});
</script>
