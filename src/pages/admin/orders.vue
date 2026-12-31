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
          ? `本頁有 ${pendingCount} 筆有效訂單待處理。點「詳情」可查看解密聯絡資訊與備註；取消訂單會自動回補商品庫存。`
          : '本頁所有有效訂單皆已完成付款與取貨。'
      "
      secondary-icon="clipboard-list"
    />

    <!-- Filter Pills + Pagination Row -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          type="button"
          class="h-8 px-3.5 rounded-full text-xs font-semibold transition-all cursor-pointer"
          :class="
            activeStatus === tab.value
              ? 'bg-[#2A728D] text-white shadow-xs'
              : 'bg-[#F3F7F9] text-[#5A6B75] hover:bg-[#E4EEF2]'
          "
          @click="handleSelectStatus(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>

      <Page :pagination="pagination" @change="handleGetOrders" />
    </div>

    <!-- Clean 5-Column Orders Table -->
    <Table :columns="columns" :data="orders" :loading="isLoading" empty-text="目前沒有符合條件的訂單">
      <template #customer="{ item }">
        <div class="min-w-[175px] text-left">
          <div class="flex items-center gap-2">
            <span class="font-semibold text-[#1C2B33]">{{ item.name }}</span>
            <span class="text-[11px] px-2 py-0.5 rounded-full bg-[#F3F7F9] text-[#4B6E7E]">
              {{ deliveryLabel(item.deliveryMethod) }}
            </span>
          </div>
          <p class="text-xs text-[#5A6B75] mt-0.5 tabular-nums">{{ item.phone || item.mail }}</p>
          <p class="text-[11px] text-[#8FA0AA] tabular-nums mt-0.5">
            {{ item.createdAt || "—" }} · <span class="font-mono">#{{ item.id.slice(0, 8) }}</span>
          </p>
        </div>
      </template>

      <template #products="{ item }">
        <div class="text-left min-w-[160px]">
          <p class="text-sm font-medium text-[#1C2B33] truncate max-w-[220px]">
            {{ summarizeProducts(item.products) }}
          </p>
          <p v-if="item.note" class="text-[11px] text-[#B85A18] truncate max-w-[220px] mt-0.5">
            備註：{{ item.note }}
          </p>
        </div>
      </template>

      <template #totalPrice="{ item }">
        <div class="text-right tabular-nums">
          <p class="font-bold text-[#1C2B33]">{{ formatPrice(item.totalPrice) }}</p>
          <p v-if="item.discountAmount > 0" class="text-[11px] text-[#1A8F6B]">
            已折 {{ formatPrice(item.discountAmount) }}
          </p>
        </div>
      </template>

      <template #status="{ item }">
        <div class="flex flex-wrap gap-1.5 justify-end md:justify-start">
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
            :class="item.isEnabled ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#FDECEF] text-[#CF3E4B]'"
          >
            {{ item.isEnabled ? "有效" : "已取消" }}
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
      </template>

      <template #function="{ item }">
        <div class="flex items-center justify-end gap-1.5">
          <button
            type="button"
            title="查看訂單詳情"
            class="h-8 px-2.5 rounded-xl bg-[#F3F7F9] hover:bg-[#E2ECEF] text-[#4B6E7E] text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            @click="handleOpenDetail(item.id)"
          >
            <fa-icon icon="eye" class="text-[11px]" />
            <span>詳情</span>
          </button>

          <template v-if="item.isEnabled">
            <button
              v-if="!item.isPaid"
              type="button"
              title="標記為已付款"
              aria-label="標記為已付款"
              class="w-8 h-8 rounded-xl bg-[#EDF5F7] hover:bg-[#2A728D] text-[#2A728D] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              @click="handleUpdateOrder(item.id, 'is_paid', true)"
            >
              <fa-icon icon="dollar-sign" class="text-xs" />
            </button>
            <button
              v-if="!item.isPicked"
              type="button"
              title="標記為已取貨"
              aria-label="標記為已取貨"
              class="w-8 h-8 rounded-xl bg-[#E6F7F1] hover:bg-[#1A8F6B] text-[#1A8F6B] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              @click="handleUpdateOrder(item.id, 'is_picked', true)"
            >
              <fa-icon icon="cart-shopping" class="text-xs" />
            </button>
            <button
              type="button"
              title="取消訂單並回補庫存"
              aria-label="取消訂單"
              class="w-8 h-8 rounded-xl bg-[#FDECEF] hover:bg-[#CF3E4B] text-[#CF3E4B] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              @click="handleCancelOrder(item as Order)"
            >
              <fa-icon icon="xmark" class="text-xs" />
            </button>
          </template>
        </div>
      </template>
    </Table>

    <!-- Slide-Over Order Detail Drawer (keeps main table uncluttered) -->
    <transition name="fade">
      <div v-if="drawerOpen" class="fixed inset-0 z-[1060] flex justify-end">
        <div class="fixed inset-0 bg-[#1C2B33]/45 backdrop-blur-xs" @click="drawerOpen = false"></div>
        <div class="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
          <div class="px-6 py-4 border-b border-[#E6EFF2] flex items-center justify-between shrink-0">
            <div>
              <h2 class="text-base font-bold text-[#1C2B33]">訂單詳情</h2>
              <p v-if="detailOrder" class="text-xs font-mono text-[#8FA0AA] mt-0.5">#{{ detailOrder.id }}</p>
            </div>
            <button
              type="button"
              aria-label="關閉抽屜"
              class="w-8 h-8 rounded-full bg-[#F3F7F9] hover:bg-[#E2ECEF] text-[#5A6B75] flex items-center justify-center cursor-pointer"
              @click="drawerOpen = false"
            >
              <fa-icon icon="xmark" class="text-sm" />
            </button>
          </div>

          <div v-if="loadingDetail" class="p-6 space-y-4">
            <div v-for="n in 4" :key="n" class="h-16 rounded-2xl bg-[#F3F7F9] animate-pulse"></div>
          </div>

          <div v-else-if="detailOrder" class="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
            <!-- Status Pills -->
            <div class="flex flex-wrap gap-2">
              <span
                class="px-3 py-1 rounded-full text-xs font-semibold"
                :class="detailOrder.isEnabled ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#FDECEF] text-[#CF3E4B]'"
              >
                {{ detailOrder.isEnabled ? "訂單有效" : "訂單已取消" }}
              </span>
              <span
                v-if="detailOrder.isEnabled"
                class="px-3 py-1 rounded-full text-xs font-semibold"
                :class="detailOrder.isPaid ? 'bg-[#E4F2F6] text-[#2A728D]' : 'bg-[#FEF0E3] text-[#C96A1B]'"
              >
                {{ detailOrder.isPaid ? "已付款" : "未付款" }}
              </span>
              <span
                v-if="detailOrder.isEnabled"
                class="px-3 py-1 rounded-full text-xs font-semibold"
                :class="detailOrder.isPicked ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#F3F7F9] text-[#5A6B75]'"
              >
                {{ detailOrder.isPicked ? "已取貨" : "未取貨" }}
              </span>
            </div>

            <!-- Customer & Delivery Section (Decrypted PII) -->
            <div class="rounded-2xl bg-[#F7FAFB] border border-[#E6EFF2] p-4 space-y-2.5">
              <p class="text-xs font-bold text-[#4B6E7E]">訂購與配送資訊（已解密）</p>
              <div class="grid grid-cols-3 gap-2 text-xs">
                <span class="text-[#8FA0AA]">姓名</span>
                <span class="col-span-2 font-semibold text-[#1C2B33]">{{ detailOrder.name }}</span>

                <span class="text-[#8FA0AA]">聯絡電話</span>
                <span class="col-span-2 font-medium text-[#1C2B33] tabular-nums">{{ detailOrder.phone || "—" }}</span>

                <span class="text-[#8FA0AA]">電子信箱</span>
                <span class="col-span-2 font-medium text-[#1C2B33] break-all">{{ detailOrder.mail }}</span>

                <span class="text-[#8FA0AA]">取貨方式</span>
                <span class="col-span-2 font-medium text-[#1C2B33]">{{ deliveryLabel(detailOrder.deliveryMethod) }}</span>

                <template v-if="detailOrder.address">
                  <span class="text-[#8FA0AA]">收件地址</span>
                  <span class="col-span-2 font-medium text-[#1C2B33]">{{ detailOrder.address }}</span>
                </template>

                <span class="text-[#8FA0AA]">付款方式</span>
                <span class="col-span-2 font-medium text-[#1C2B33]">{{ paymentLabel(detailOrder.paymentMethod) }}</span>
              </div>
            </div>

            <!-- Customer Note -->
            <div v-if="detailOrder.note" class="rounded-2xl bg-[#FCE0CF]/60 p-4 text-xs">
              <p class="font-bold text-[#9A5518] mb-1">顧客備註</p>
              <p class="text-[#1C2B33] leading-relaxed">{{ detailOrder.note }}</p>
            </div>

            <!-- Items & Price Breakdown -->
            <div class="rounded-2xl border border-[#E6EFF2] p-4 space-y-3">
              <p class="text-xs font-bold text-[#4B6E7E]">購買品項明細</p>
              <div class="divide-y divide-[#EDF3F5]">
                <div
                  v-for="(p, idx) in detailOrder.products"
                  :key="p.product_id || `${p.name}-${idx}`"
                  class="py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p class="font-semibold text-[#1C2B33]">{{ p.name }}</p>
                    <p class="text-[#8FA0AA] tabular-nums">{{ formatPrice(p.price) }} × {{ p.count }}</p>
                  </div>
                  <span class="font-bold text-[#1C2B33] tabular-nums">{{ formatPrice(p.price * p.count) }}</span>
                </div>
              </div>

              <div class="pt-3 border-t border-[#EDF3F5] space-y-1.5 text-xs tabular-nums">
                <div class="flex justify-between text-[#5A6B75]">
                  <span>商品小計</span>
                  <span>{{ formatPrice(detailOrder.subtotal || detailOrder.totalPrice) }}</span>
                </div>
                <div v-if="detailOrder.discountAmount > 0" class="flex justify-between text-[#1A8F6B]">
                  <span>優惠券折抵（{{ detailOrder.couponCode }}）</span>
                  <span>-{{ formatPrice(detailOrder.discountAmount) }}</span>
                </div>
                <div class="flex justify-between text-[#5A6B75]">
                  <span>運費</span>
                  <span>{{ formatPrice(detailOrder.shippingFee) }}</span>
                </div>
                <div class="flex justify-between items-baseline pt-2 border-t border-[#EDF3F5]">
                  <span class="font-semibold text-[#1C2B33]">實付總計</span>
                  <span class="text-lg font-bold text-[#2A728D]">{{ formatPrice(detailOrder.totalPrice) }}</span>
                </div>
              </div>
            </div>

            <!-- Timeline -->
            <div class="rounded-2xl bg-[#F7FAFB] border border-[#E6EFF2] p-4 text-xs space-y-1.5 tabular-nums text-[#5A6B75]">
              <p class="font-bold text-[#4B6E7E] mb-2">時間紀錄</p>
              <p>下單時間：{{ detailOrder.createdAt || "—" }}</p>
              <p v-if="detailOrder.paidAt">付款時間：{{ detailOrder.paidAt }}</p>
              <p v-if="detailOrder.pickedAt">取貨時間：{{ detailOrder.pickedAt }}</p>
              <p v-if="detailOrder.disabledAt" class="text-[#CF3E4B]">取消時間：{{ detailOrder.disabledAt }}</p>
            </div>
          </div>

          <!-- Drawer Footer Actions -->
          <div
            v-if="detailOrder && detailOrder.isEnabled"
            class="px-6 py-4 border-t border-[#E6EFF2] bg-[#FAFDFE] flex flex-wrap gap-2 shrink-0"
          >
            <button
              v-if="!detailOrder.isPaid"
              type="button"
              class="flex-1 h-10 rounded-xl bg-[#2A728D] hover:bg-[#215C73] text-white text-xs font-semibold cursor-pointer transition-colors"
              @click="handleUpdateOrder(detailOrder.id, 'is_paid', true)"
            >
              標記已付款
            </button>
            <button
              v-if="!detailOrder.isPicked"
              type="button"
              class="flex-1 h-10 rounded-xl bg-[#1A8F6B] hover:bg-[#147456] text-white text-xs font-semibold cursor-pointer transition-colors"
              @click="handleUpdateOrder(detailOrder.id, 'is_picked', true)"
            >
              標記已取貨
            </button>
            <button
              type="button"
              class="h-10 px-4 rounded-xl bg-[#FDECEF] hover:bg-[#FAD6DD] text-[#CF3E4B] text-xs font-semibold cursor-pointer transition-colors"
              @click="handleCancelOrder(detailOrder)"
            >
              取消訂單
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";

import { getAdminOrdersApi, getAdminOrderDetailApi, updateAdminOrderApi } from "@/request/order";

import type { Pagination } from "@/types/api";
import type { Order, ApiOrder, OrderProduct, UpdateOrderPayload } from "@/types/order";

import { useToast } from "@/composables/useToast";
import { useAdminStore } from "@/stores/admin";
import { getDateTimeString } from "@/utils/day";
import { formatPrice } from "@/utils/format";

import SummaryBar from "@/components/admin/summaryBar.vue";
import Page from "@/components/admin/pagination.vue";
import Table, { type TableColumn } from "@/components/admin/table.vue";

defineOptions({ name: "AdminOrdersPage" });

const toast = useToast();
const adminStore = useAdminStore();

const statusTabs = [
  { label: "全部", value: "" },
  { label: "待付款", value: "unpaid" },
  { label: "待取貨", value: "unpicked" },
  { label: "已完成", value: "completed" },
  { label: "已取消", value: "cancelled" },
];

const columns: TableColumn[] = [
  { name: "訂購人／時間", key: "customer", custom: true },
  { name: "購買品項", key: "products", custom: true },
  { name: "實付金額", key: "totalPrice", custom: true, align: "right" },
  { name: "狀態", key: "status", custom: true },
  { name: "操作", key: "function", custom: true, align: "right" },
];

const orders = ref<Order[]>([]);
const pagination = ref<Partial<Pagination>>({});
const activeStatus = ref("");
const isLoading = ref(false);

const drawerOpen = ref(false);
const loadingDetail = ref(false);
const detailOrder = ref<Order | null>(null);

const mapApiOrder = (item: ApiOrder): Order => ({
  id: item.id,
  name: item.name,
  mail: item.mail,
  phone: item.phone || "",
  deliveryMethod: item.delivery_method || "pickup",
  address: item.address || "",
  paymentMethod: item.payment_method || "cod",
  note: item.note || "",
  couponCode: item.coupon_code || "",
  subtotal: Number(item.subtotal || item.total_price || 0),
  discountAmount: Number(item.discount_amount || 0),
  shippingFee: Number(item.shipping_fee || 0),
  totalPrice: Number(item.total_price || 0),
  isPaid: item.is_paid,
  isPicked: item.is_picked,
  isEnabled: item.is_enabled,
  paidAt: item.paid_at ? getDateTimeString(item.paid_at) : "",
  pickedAt: item.picked_at ? getDateTimeString(item.picked_at) : "",
  createdAt: item.created_at ? getDateTimeString(item.created_at) : "",
  disabledAt: item.disabled_at ? getDateTimeString(item.disabled_at) : "",
  products: item.products || [],
});

const deliveryLabel = (method: string) => (method === "delivery" ? "宅配到府" : "門市自取");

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

const summarizeProducts = (items: OrderProduct[]) => {
  if (!items || items.length === 0) return "—";
  const totalQty = items.reduce((sum, p) => sum + p.count, 0);
  if (items.length === 1) return `${items[0].name} × ${items[0].count}`;
  return `${items[0].name} 等 ${items.length} 項（共 ${totalQty} 件）`;
};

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
    const response = await getAdminOrdersApi(page, adminStore.search, activeStatus.value);
    orders.value = (response.data || []).map(mapApiOrder);
    pagination.value = (response.pagination as Pagination) || {};
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "載入訂單清單失敗");
  } finally {
    isLoading.value = false;
  }
};

const handleSelectStatus = (status: string) => {
  activeStatus.value = status;
  handleGetOrders(1);
};

const handleOpenDetail = async (id: string) => {
  drawerOpen.value = true;
  loadingDetail.value = true;
  detailOrder.value = null;
  try {
    const raw = await getAdminOrderDetailApi(id);
    detailOrder.value = mapApiOrder(raw);
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "讀取訂單詳情失敗");
    drawerOpen.value = false;
  } finally {
    loadingDetail.value = false;
  }
};

const handleUpdateOrder = async (id: string, column: keyof UpdateOrderPayload, value: boolean) => {
  try {
    const param: UpdateOrderPayload = { [column]: value };
    const res = await updateAdminOrderApi(id, param);
    const labelMap: Record<keyof UpdateOrderPayload, string> = {
      is_paid: "已更新為「已付款」",
      is_picked: "已更新為「已取貨」",
      is_enabled: "已取消訂單並自動回補商品庫存",
    };
    toast.success(labelMap[column]);
    if (detailOrder.value?.id === id && res.data) {
      detailOrder.value = mapApiOrder(res.data);
    }
    await handleGetOrders(pagination.value.currentPage || 1);
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "更新訂單狀態失敗");
  }
};

const handleCancelOrder = (order: Order) => {
  if (!window.confirm(`確定要取消「${order.name}」的訂單（#${order.id}）嗎？系統將自動回補該筆訂單的商品庫存。`)) return;
  handleUpdateOrder(order.id, "is_enabled", false);
};

handleGetOrders();

watch(
  () => adminStore.search,
  () => handleGetOrders(1),
);
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
