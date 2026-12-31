<template>
  <div class="space-y-5">
    <SummaryBar
      primary-label="訂單總覽"
      :primary-value="pagination.totalCount ?? orders.length"
      primary-unit="筆訂單"
      :stats="primaryStats"
      secondary-label="待處理訂單"
      :secondary-value="pendingCount"
      secondary-unit="筆待付款／取貨"
      :secondary-hint="
        pendingCount > 0
          ? `本頁有 ${pendingCount} 筆有效訂單尚未完成付款或取貨，可直接點擊右側按鈕更新狀態。`
          : '本頁所有有效訂單皆已完成付款與取貨。'
      "
      secondary-icon="clipboard-list"
    />

    <div class="flex items-center justify-between gap-3">
      <h1 class="text-base font-bold text-[#1C2B33]">訂單清單</h1>
      <Page :pagination="pagination" @change="handleGetOrders" />
    </div>

    <Table :columns="columns" :data="orders" :loading="isLoading" empty-text="目前沒有符合的訂單">
      <template #customer="{ item }">
        <div class="min-w-[170px] text-left">
          <p class="font-semibold text-[#1C2B33]">{{ item.name }}</p>
          <p class="text-xs text-[#5A6B75] truncate max-w-[200px]">{{ item.mail }}</p>
          <p class="text-[11px] text-[#8FA0AA] font-mono mt-0.5 truncate max-w-[180px]" :title="item.id">#{{ item.id }}</p>
        </div>
      </template>

      <template #products="{ item }">
        <div class="flex flex-col gap-1 text-xs min-w-[200px] text-left">
          <div
            v-for="(product, index) in item.products"
            :key="product.product_id || `${product.name}-${index}`"
            class="flex items-center justify-between gap-2 bg-[#F7FAFB] rounded-lg px-2.5 py-1"
          >
            <span class="font-medium text-[#1C2B33]">{{ product.name }} × {{ product.count }}</span>
            <span class="text-[#5A6B75] tabular-nums shrink-0">${{ (product.price * product.count).toLocaleString() }}</span>
          </div>
        </div>
      </template>

      <template #totalPrice="{ item }">
        <span class="font-bold text-[#1C2B33] tabular-nums">{{ item.totalPrice }}</span>
      </template>

      <template #status="{ item }">
        <div class="flex flex-col gap-1.5 items-end md:items-start">
          <div class="flex flex-wrap gap-1.5 justify-end md:justify-start">
            <span
              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
              :class="item.isEnabled ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#FDECEF] text-[#CF3E4B]'"
            >
              {{ item.isEnabled ? "訂單有效" : "已取消" }}
            </span>
            <template v-if="item.isEnabled">
              <span
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                :class="item.isPaid ? 'bg-[#E4F2F6] text-[#2A728D]' : 'bg-[#FEF0E3] text-[#C96A1B]'"
              >
                {{ item.isPaid ? "已付款" : "未付款" }}
              </span>
              <span
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                :class="item.isPicked ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#F3F7F9] text-[#5A6B75]'"
              >
                {{ item.isPicked ? "已取貨" : "未取貨" }}
              </span>
            </template>
          </div>
          <div v-if="item.isEnabled && (item.paidAt || item.pickedAt)" class="text-[11px] text-[#8FA0AA] tabular-nums space-y-0.5">
            <p v-if="item.paidAt">付款：{{ item.paidAt }}</p>
            <p v-if="item.pickedAt">取貨：{{ item.pickedAt }}</p>
          </div>
        </div>
      </template>

      <template #function="{ item }">
        <div v-if="item.isEnabled" class="flex items-center justify-end gap-1.5">
          <button
            v-if="!item.isPaid"
            type="button"
            title="標記為已付款"
            class="h-8 px-2.5 rounded-xl bg-[#EDF5F7] hover:bg-[#2A728D] text-[#2A728D] hover:text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            @click="handleUpdateOrder(item.id, 'is_paid', true)"
          >
            <fa-icon icon="dollar-sign" class="text-[11px]" />
            <span>付款</span>
          </button>
          <button
            v-if="!item.isPicked"
            type="button"
            title="標記為已取貨"
            class="h-8 px-2.5 rounded-xl bg-[#E6F7F1] hover:bg-[#1A8F6B] text-[#1A8F6B] hover:text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            @click="handleUpdateOrder(item.id, 'is_picked', true)"
          >
            <fa-icon icon="cart-shopping" class="text-[11px]" />
            <span>取貨</span>
          </button>
          <button
            type="button"
            title="取消訂單"
            aria-label="取消訂單"
            class="w-8 h-8 rounded-xl bg-[#FDECEF] hover:bg-[#CF3E4B] text-[#CF3E4B] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            @click="handleCancelOrder(item as Order)"
          >
            <fa-icon icon="xmark" class="text-xs" />
          </button>
        </div>
        <span v-else class="text-xs text-[#9AAAB4]">—</span>
      </template>
    </Table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";

import { getAdminOrdersApi, updateAdminOrderApi } from "@/request/order";

import type { ApiResponse, Pagination } from "@/types/api";
import type { Order, ApiOrder, UpdateOrderPayload } from "@/types/order";

import { useToast } from "@/composables/useToast";
import { useAdminStore } from "@/stores/admin";
import { getDateTimeString } from "@/utils/day";

import SummaryBar from "@/components/admin/summaryBar.vue";
import Page from "@/components/admin/pagination.vue";
import Table, { type TableColumn } from "@/components/admin/table.vue";

defineOptions({ name: "AdminOrdersPage" });

const toast = useToast();
const adminStore = useAdminStore();

const columns: TableColumn[] = [
  { name: "訂購人／編號", key: "customer", custom: true },
  { name: "購買品項", key: "products", custom: true },
  { name: "總金額", key: "totalPrice", custom: true, align: "right" },
  { name: "訂單狀態", key: "status", custom: true },
  { name: "操作", key: "function", custom: true, align: "right" },
];

const orders = ref<Order[]>([]);
const pagination = ref<Partial<Pagination>>({});
const isLoading = ref(false);

const activeOrders = computed(() => orders.value.filter((o) => o.isEnabled));
const pendingCount = computed(() => activeOrders.value.filter((o) => !o.isPaid || !o.isPicked).length);
const completedCount = computed(() => activeOrders.value.filter((o) => o.isPaid && o.isPicked).length);

const primaryStats = computed(() => [
  { label: "本頁有效訂單", value: `${activeOrders.value.length} / ${orders.value.length}` },
  { label: "已完成", value: completedCount.value },
]);

const handleGetOrders = async (page = 1) => {
  isLoading.value = true;
  try {
    const response: ApiResponse = await getAdminOrdersApi(page, adminStore.search);
    orders.value = (response.data || []).map((item: ApiOrder) => ({
      id: item.id,
      name: item.name,
      mail: item.mail,
      note: item.note,
      totalPrice: `$${Number(item.total_price || 0).toLocaleString()}`,
      isPaid: item.is_paid,
      isPicked: item.is_picked,
      isEnabled: item.is_enabled,
      paidAt: item.paid_at ? getDateTimeString(item.paid_at) : "",
      pickedAt: item.picked_at ? getDateTimeString(item.picked_at) : "",
      products: item.products || [],
    })) as Order[];
    pagination.value = (response.pagination as Pagination) || {};
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "載入訂單清單失敗");
  } finally {
    isLoading.value = false;
  }
};

const handleUpdateOrder = async (id: string, column: keyof UpdateOrderPayload, value: boolean) => {
  try {
    const param: UpdateOrderPayload = { [column]: value };
    await updateAdminOrderApi(id, param);
    const labelMap: Record<keyof UpdateOrderPayload, string> = {
      is_paid: "已更新為「已付款」",
      is_picked: "已更新為「已取貨」",
      is_enabled: "已取消該筆訂單",
    };
    toast.success(labelMap[column]);
    await handleGetOrders(pagination.value.currentPage || 1);
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "更新訂單狀態失敗");
  }
};

const handleCancelOrder = (order: Order) => {
  if (!window.confirm(`確定要取消「${order.name}」的訂單（#${order.id}）嗎？`)) return;
  handleUpdateOrder(order.id, "is_enabled", false);
};

handleGetOrders();

watch(
  () => adminStore.search,
  () => handleGetOrders(1),
);
</script>
