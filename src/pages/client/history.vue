<template>
  <form class="flex flex-col gap-3 sm:flex-row sm:items-center" @submit.prevent="searchOrders">
    <div class="flex flex-1 max-w-72 items-center gap-x-2 bg-gray-200 px-3 py-2">
      <fa-icon icon="search" class="text-gray-500 text-sm"></fa-icon>
      <input type="text" v-model="orderId" placeholder="請輸入訂單編號" class="w-full outline-none bg-transparent text-sm" required />
    </div>
    <div class="flex flex-1 max-w-72 items-center gap-x-2 bg-gray-200 px-3 py-2">
      <input type="email" v-model="email" placeholder="請輸入下單電子郵件" class="w-full outline-none bg-transparent text-sm" required />
    </div>
    <button
      type="submit"
      :disabled="isLoading"
      class="bg-[#477182] text-white px-5 py-2 cursor-pointer text-sm disabled:opacity-50"
    >
      {{ isLoading ? "查詢中..." : "搜尋" }}
    </button>
  </form>

  <p v-if="errorMessage" class="mt-4 text-sm text-red-500">{{ errorMessage }}</p>

  <div v-if="order" class="flex flex-col gap-y-4 mt-6">
    <div class="p-4 border border-gray-200 shadow-sm">
      <div class="flex flex-wrap justify-between items-center gap-2 mb-4 pb-3 border-b border-gray-200">
        <span class="text-sm font-medium text-gray-800">訂單號: #{{ order.id }}</span>
        <span class="text-sm text-gray-600">下單日期: {{ order.createAt }}</span>
      </div>
      <div class="flex flex-wrap gap-2 mb-4 text-xs">
        <span
          class="px-2 py-0.5 rounded"
          :class="order.isEnabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'"
        >
          {{ order.isEnabled ? "訂單成立" : "訂單已取消" }}
        </span>
        <template v-if="order.isEnabled">
          <span
            class="px-2 py-0.5 rounded"
            :class="order.isPaid ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'"
          >
            {{ order.isPaid ? "已付款" : "未付款" }}
          </span>
          <span
            class="px-2 py-0.5 rounded"
            :class="order.isPicked ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'"
          >
            {{ order.isPicked ? "已取貨" : "未取貨" }}
          </span>
        </template>
      </div>
      <div class="flex flex-col gap-y-2">
        <div
          class="flex justify-between items-center text-sm text-gray-600"
          v-for="item in order.products"
          :key="item.productId || item.name"
        >
          <span class="block w-1/4">{{ item.name }}</span>
          <span class="block w-1/4">x {{ item.quantity }}</span>
          <span class="block w-1/4">單價 : ${{ item.price.toFixed(2) }}</span>
          <span class="block w-1/4 text-right">小計 : ${{ item.total.toFixed(2) }}</span>
        </div>
      </div>
      <div class="flex justify-end items-center mt-4 pt-3 border-t border-gray-200">
        <span class="text-base font-semibold text-gray-900">訂單總金額 : ${{ order.totalPrice.toFixed(2) }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { lookupOrderApi } from "@/request/order";
import type { ApiClientOrder } from "@/types/order";
import { getDateTimeString } from "@/utils/day";

type DisplayOrder = {
  id: string;
  createAt: string;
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

const orderId = ref("");
const email = ref("");
const order = ref<DisplayOrder | null>(null);
const errorMessage = ref("");
const isLoading = ref(false);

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
    order.value = {
      id: data.id,
      createAt: getDateTimeString(data.created_at),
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
</script>
