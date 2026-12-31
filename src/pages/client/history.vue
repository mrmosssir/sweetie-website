<template>
  <div class="max-w-3xl mx-auto space-y-8">
    <!-- Header -->
    <div class="text-center">
      <span class="inline-block w-8 h-1 rounded-full bg-[#477182] mb-2"></span>
      <h1 class="text-2xl sm:text-3xl font-bold text-[#1C2B33] tracking-tight">查詢訂單進度</h1>
      <p class="text-xs sm:text-sm text-[#8FA0AA] mt-1.5">
        請輸入下單時的訂單編號與電子郵件查詢進度。
      </p>
    </div>

    <!-- Lookup Card -->
    <form
      class="rounded-3xl bg-[#F7F9FA] border border-[#E8EEF0] p-5 sm:p-7 space-y-4"
      @submit.prevent="searchOrders"
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1.5">
          <label for="lookup-order-id" class="text-xs font-semibold text-[#5A6B75]">
            訂單編號 <span class="text-[#CF3E4B]">*</span>
          </label>
          <div
            class="flex items-center gap-2 h-11 px-3.5 rounded-xl bg-white border border-[#E2ECEF] focus-within:border-[#477182] focus-within:ring-2 focus-within:ring-[#477182]/15 transition-all"
          >
            <fa-icon icon="search" class="text-[#8FA0AA] text-xs shrink-0" />
            <input
              id="lookup-order-id"
              v-model="orderId"
              type="text"
              placeholder="請輸入完整訂單編號"
              required
              class="w-full bg-transparent outline-none text-sm text-[#1C2B33] placeholder:text-[#94A3AD]"
            />
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="lookup-email" class="text-xs font-semibold text-[#5A6B75]">
            下單電子郵件 <span class="text-[#CF3E4B]">*</span>
          </label>
          <div
            class="flex items-center gap-2 h-11 px-3.5 rounded-xl bg-white border border-[#E2ECEF] focus-within:border-[#477182] focus-within:ring-2 focus-within:ring-[#477182]/15 transition-all"
          >
            <fa-icon icon="envelope" class="text-[#8FA0AA] text-xs shrink-0" />
            <input
              id="lookup-email"
              v-model="email"
              type="email"
              placeholder="example@email.com"
              required
              class="w-full bg-transparent outline-none text-sm text-[#1C2B33] placeholder:text-[#94A3AD]"
            />
          </div>
        </div>
      </div>

      <div class="flex justify-end pt-1">
        <button
          type="submit"
          :disabled="isLoading"
          class="w-full sm:w-auto px-8 h-11 rounded-full bg-[#477182] hover:bg-[#365867] active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(71,113,130,0.2)]"
        >
          <fa-icon v-if="isLoading" icon="spinner" class="animate-spin text-xs" />
          <span>{{ isLoading ? "查詢中..." : "查詢訂單" }}</span>
        </button>
      </div>
    </form>

    <!-- Error Notice -->
    <div
      v-if="errorMessage"
      role="alert"
      class="flex items-center gap-2.5 px-4 py-3.5 rounded-2xl bg-[#FDECEF] border border-[#F7C5CE] text-[#A82734] text-sm"
    >
      <fa-icon icon="circle-exclamation" class="shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Order Receipt Card -->
    <article
      v-if="order"
      class="rounded-3xl bg-white border border-[#E8EEF0] shadow-[0_10px_32px_rgba(28,43,51,0.06)] overflow-hidden"
    >
      <div class="px-6 py-5 bg-[#F7F9FA] border-b border-[#E8EEF0] flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-xs text-[#8FA0AA]">訂單編號</p>
          <p class="text-base font-mono font-bold text-[#1C2B33] mt-0.5">#{{ order.id }}</p>
        </div>
        <div class="text-left sm:text-right">
          <p class="text-xs text-[#8FA0AA]">下單時間</p>
          <p class="text-sm font-medium text-[#5A6B75] tabular-nums mt-0.5">{{ order.createAt }}</p>
        </div>
      </div>

      <div class="p-6 space-y-6">
        <!-- Status Badges + Pay Now Action -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold"
              :class="order.isEnabled ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#FDECEF] text-[#CF3E4B]'"
            >
              {{ order.isEnabled ? "訂單成立" : "訂單已取消" }}
            </span>
            <template v-if="order.isEnabled">
              <span
                class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold"
                :class="order.isPaid ? 'bg-[#477182]/12 text-[#477182]' : 'bg-[#FEF0E3] text-[#C96A1B]'"
              >
                {{ order.isPaid ? "已付款" : "待付款" }}
              </span>
              <span
                class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold"
                :class="order.isPicked ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#F3F7F9] text-[#5A6B75]'"
              >
                {{ order.isPicked ? "已取貨" : "待取貨" }}
              </span>
            </template>
          </div>

          <router-link
            v-if="order.isEnabled && !order.isPaid"
            :to="{ path: `/order/pay/${order.id}`, query: { mail: queriedEmail } }"
            class="h-9 px-4 rounded-full bg-[#477182] hover:bg-[#365867] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <fa-icon icon="credit-card" class="text-[11px]" />
            <span>前往線上付款（Demo）</span>
          </router-link>
        </div>

        <!-- Masked Delivery & Payment Meta -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-[#F7F9FA] p-4 text-xs">
          <div>
            <span class="text-[#8FA0AA]">取貨／配送方式：</span>
            <span class="font-semibold text-[#1C2B33]">{{ order.deliveryMethod === "delivery" ? "宅配到府" : "門市自取" }}</span>
          </div>
          <div>
            <span class="text-[#8FA0AA]">付款方式：</span>
            <span class="font-semibold text-[#1C2B33]">{{ paymentLabel(order.paymentMethod) }}</span>
          </div>
          <div v-if="order.maskedPhone">
            <span class="text-[#8FA0AA]">聯絡電話：</span>
            <span class="font-medium text-[#1C2B33] tabular-nums">{{ order.maskedPhone }}</span>
          </div>
          <div v-if="order.maskedAddress">
            <span class="text-[#8FA0AA]">收件地址：</span>
            <span class="font-medium text-[#1C2B33]">{{ order.maskedAddress }}</span>
          </div>
        </div>

        <!-- Product Breakdown -->
        <div class="divide-y divide-[#EDF2F4] border-y border-[#EDF2F4]">
          <div
            v-for="(item, idx) in order.products"
            :key="item.productId || `${item.name}-${idx}`"
            class="py-3.5 flex items-center justify-between gap-4 text-sm"
          >
            <div class="min-w-0">
              <p class="font-semibold text-[#1C2B33]">{{ item.name }}</p>
              <p class="text-xs text-[#8FA0AA] mt-0.5 tabular-nums">
                單價 {{ formatPrice(item.price) }} × {{ item.quantity }}
              </p>
            </div>
            <span class="font-bold text-[#1C2B33] tabular-nums shrink-0">{{ formatPrice(item.total) }}</span>
          </div>
        </div>

        <p v-if="order.note" class="text-xs sm:text-sm text-[#5A6B75] bg-[#F7F9FA] rounded-xl px-4 py-3">
          <span class="font-semibold text-[#1C2B33]">備註：</span>{{ order.note }}
        </p>

        <!-- Cost Breakdown -->
        <div class="space-y-2 text-sm tabular-nums">
          <div class="flex justify-between text-[#5A6B75]">
            <span>商品小計</span>
            <span>{{ formatPrice(order.subtotal) }}</span>
          </div>
          <div v-if="order.discountAmount > 0" class="flex justify-between text-[#1A8F6B]">
            <span>優惠券折抵（{{ order.couponCode }}）</span>
            <span>-{{ formatPrice(order.discountAmount) }}</span>
          </div>
          <div class="flex justify-between text-[#5A6B75]">
            <span>運費</span>
            <span>{{ order.shippingFee === 0 ? "免運" : formatPrice(order.shippingFee) }}</span>
          </div>
          <div class="flex items-baseline justify-between pt-3 border-t border-[#EDF2F4]">
            <span class="text-sm font-semibold text-[#1C2B33]">訂單總金額</span>
            <span class="text-2xl font-bold text-[#477182]">{{ formatPrice(order.totalPrice) }}</span>
          </div>
        </div>
      </div>
    </article>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { lookupOrderApi } from "@/request/order";
import type { ApiClientOrder } from "@/types/order";
import { getDateTimeString } from "@/utils/day";
import { formatPrice } from "@/utils/format";

defineOptions({ name: "ClientOrderHistoryPage" });

type DisplayOrder = {
  id: string;
  createAt: string;
  deliveryMethod: string;
  paymentMethod: string;
  maskedPhone?: string;
  maskedAddress?: string;
  couponCode?: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  note?: string;
  totalPrice: number;
  isEnabled: boolean;
  isPaid: boolean;
  isPicked: boolean;
  products: {
    productId?: string;
    name: string;
    quantity: number;
    price: number;
    total: number;
  }[];
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const route = useRoute();

const orderId = ref(String(route.query.id || ""));
const email = ref(String(route.query.mail || ""));
const queriedEmail = ref("");
const order = ref<DisplayOrder | null>(null);
const errorMessage = ref("");
const isLoading = ref(false);

const paymentLabel = (method: string) => {
  switch (method) {
    case "mock_card":
      return "線上付款（模擬信用卡）";
    case "mock_linepay":
      return "線上付款（模擬 LINE Pay）";
    default:
      return "取貨付款";
  }
};

const searchOrders = async () => {
  errorMessage.value = "";
  order.value = null;

  const trimmedId = orderId.value.trim();
  const trimmedEmail = email.value.trim();

  if (!trimmedId || !trimmedEmail) {
    errorMessage.value = "請同時輸入訂單編號與電子郵件";
    return;
  }
  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errorMessage.value = "電子郵件格式不正確";
    return;
  }

  isLoading.value = true;
  try {
    const response = await lookupOrderApi(trimmedId, trimmedEmail);
    const data: ApiClientOrder = response.data;
    if (!data) {
      errorMessage.value = "查無符合的訂單，請確認訂單編號與電子郵件是否正確";
      return;
    }
    queriedEmail.value = trimmedEmail;
    order.value = {
      id: data.id,
      createAt: getDateTimeString(data.created_at),
      deliveryMethod: data.delivery_method || "pickup",
      paymentMethod: data.payment_method || "cod",
      maskedPhone: data.masked_phone,
      maskedAddress: data.masked_address,
      couponCode: data.coupon_code,
      subtotal: data.subtotal || data.total_price,
      discountAmount: data.discount_amount || 0,
      shippingFee: data.shipping_fee || 0,
      note: data.note,
      totalPrice: data.total_price,
      isEnabled: data.is_enabled,
      isPaid: data.is_paid,
      isPicked: data.is_picked,
      products: (data.products || []).map((item) => ({
        productId: item.product_id,
        name: item.name,
        quantity: item.count,
        price: item.price,
        total: item.count * item.price,
      })),
    };
  } catch (error: any) {
    errorMessage.value = error?.response?.data?.message || "查無符合的訂單，請確認訂單編號與電子郵件是否正確";
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  if (orderId.value.trim() && email.value.trim()) {
    searchOrders();
  }
});
</script>
