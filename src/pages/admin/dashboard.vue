<template>
  <div class="space-y-6">
    <!-- Loading State -->
    <div v-if="isLoading" class="space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-8 h-52 rounded-[22px] bg-[#F3F7F9] animate-pulse"></div>
        <div class="lg:col-span-4 h-52 rounded-[22px] bg-[#FCE0CF]/50 animate-pulse"></div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div v-for="n in 3" :key="n" class="lg:col-span-4 h-64 rounded-[22px] bg-[#F3F7F9] animate-pulse"></div>
      </div>
    </div>

    <template v-else-if="summary">
      <!-- Top Hero Row (Circle Reference Layout) -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Left Hero Gradient Card -->
        <div
          class="lg:col-span-7 xl:col-span-8 admin-hero-gradient rounded-[22px] p-6 sm:p-7 text-white relative overflow-hidden flex flex-col justify-between min-h-[220px]"
        >
          <div class="pointer-events-none absolute -top-12 -right-10 w-48 h-48 rounded-full bg-white/10"></div>
          <div class="pointer-events-none absolute -bottom-16 right-28 w-40 h-40 rounded-full bg-[#FCE0CF]/20"></div>

          <div class="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="text-xs font-medium text-white/80 tracking-wide">有效訂單總營收</p>
              <p class="text-4xl sm:text-5xl font-bold tabular-nums tracking-tight mt-1.5">
                {{ formatPrice(summary.total_revenue) }}
              </p>
              <p class="text-xs text-white/75 mt-1.5 tabular-nums">
                有效訂單 {{ summary.active_orders }} 筆・已取消 {{ summary.cancelled_orders }} 筆
              </p>
            </div>

            <router-link
              to="/admin/orders"
              class="h-10 px-4 rounded-xl bg-[#2A728D] hover:bg-[#215C73] text-white text-xs sm:text-sm font-semibold shadow-[0_6px_18px_rgba(16,42,56,0.28)] transition-all inline-flex items-center gap-2 shrink-0"
            >
              <span>管理訂單</span>
              <fa-icon icon="angle-right" class="text-xs" />
            </router-link>
          </div>

          <div class="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
            <div class="bg-white/15 backdrop-blur-xs rounded-2xl px-4 py-3">
              <p class="text-[11px] text-white/80">已收款金額</p>
              <p class="text-lg font-bold tabular-nums mt-0.5">{{ formatPrice(summary.paid_revenue) }}</p>
            </div>
            <div class="bg-white/15 backdrop-blur-xs rounded-2xl px-4 py-3">
              <p class="text-[11px] text-white/80">平均客單價</p>
              <p class="text-lg font-bold tabular-nums mt-0.5">{{ formatPrice(summary.avg_order_value) }}</p>
            </div>
            <div class="col-span-2 sm:col-span-1 bg-white/15 backdrop-blur-xs rounded-2xl px-4 py-3">
              <p class="text-[11px] text-white/80">上架商品</p>
              <p class="text-lg font-bold tabular-nums mt-0.5">
                {{ summary.enabled_products }}
                <span class="text-xs font-normal text-white/75">/ {{ summary.total_products }}</span>
              </p>
            </div>
          </div>
        </div>

        <!-- Right Warm Peach Fulfillment Gauge Card -->
        <div class="lg:col-span-5 xl:col-span-4 bg-[#FCE0CF] rounded-[22px] p-6 text-[#1C2B33] flex flex-col justify-between min-h-[220px]">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-xs font-semibold text-[#5A6B75]">訂單履約完成率</p>
              <div class="flex items-baseline gap-1.5 mt-1.5">
                <span class="text-4xl font-bold tabular-nums tracking-tight">{{ completionRate }}%</span>
              </div>
              <p class="text-xs text-[#5A6B75] mt-1 tabular-nums">
                已完成 {{ summary.completed_orders }} / {{ summary.active_orders }} 筆
              </p>
            </div>

            <!-- Apricot Arc Gauge -->
            <svg viewBox="0 0 88 54" class="w-24 h-14 shrink-0" aria-hidden="true">
              <path
                d="M 10 46 A 34 34 0 0 1 78 46"
                fill="none"
                stroke="#F5C7A9"
                stroke-width="8"
                stroke-linecap="round"
              />
              <path
                d="M 10 46 A 34 34 0 0 1 78 46"
                fill="none"
                stroke="#F2994A"
                stroke-width="8"
                stroke-linecap="round"
                :stroke-dasharray="`${gaugeFilled} 107`"
              />
            </svg>
          </div>

          <div class="bg-white/85 rounded-2xl p-3.5 mt-4 space-y-2 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-[#5A6B75]">待付款 / 待取貨</span>
              <span class="font-bold text-[#C96A1B] tabular-nums">
                {{ summary.unpaid_orders }} 筆 / {{ summary.unpicked_orders }} 筆
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-[#5A6B75]">已售完 / 低庫存商品</span>
              <span class="font-bold text-[#CF3E4B] tabular-nums">
                {{ summary.out_of_stock_count }} 項 / {{ summary.low_stock_count }} 項
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Bottom 3-Column Analytics Row -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Card 1: 6-Month Revenue Capsule Bar Chart -->
        <div class="lg:col-span-4 rounded-[22px] bg-[#F7FAFB] border border-[#E6EFF2] p-5 flex flex-col justify-between">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h2 class="text-sm font-bold text-[#1C2B33]">近 6 個月營收趨勢</h2>
              <p class="text-[11px] text-[#8FA0AA] mt-0.5">有效訂單金額統計</p>
            </div>
            <span class="w-9 h-9 rounded-xl bg-[#2A728D] text-white flex items-center justify-center text-xs">
              <fa-icon icon="dollar-sign" />
            </span>
          </div>

          <div class="h-44 flex items-end justify-between gap-2 pt-4">
            <div
              v-for="m in summary.monthly_revenue"
              :key="m.month"
              class="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
              :title="`${m.month}：${formatPrice(m.revenue)}（${m.order_count} 筆）`"
            >
              <span class="text-[10px] font-semibold text-[#2A728D] tabular-nums opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {{ formatPrice(m.revenue) }}
              </span>
              <div class="w-3.5 h-28 rounded-full bg-[#E6EFF2] flex items-end overflow-hidden p-0.5">
                <div
                  class="w-full rounded-full bg-gradient-to-t from-[#2A728D] to-[#63A3B8] transition-all duration-500"
                  :style="{ height: barHeight(m.revenue) }"
                ></div>
              </div>
              <span class="text-[11px] font-medium text-[#5A6B75] tabular-nums">{{ m.label }}</span>
            </div>
          </div>
        </div>

        <!-- Card 2: Top Selling / Low Stock Toggle List -->
        <div class="lg:col-span-4 rounded-[22px] bg-[#F7FAFB] border border-[#E6EFF2] p-5 flex flex-col">
          <div class="flex items-center justify-between gap-2 mb-4">
            <h2 class="text-sm font-bold text-[#1C2B33]">商品焦點</h2>
            <div class="inline-flex rounded-full bg-white p-0.5 border border-[#E2ECEF] text-[11px]">
              <button
                type="button"
                class="px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer"
                :class="productTab === 'top' ? 'bg-[#2A728D] text-white' : 'text-[#5A6B75]'"
                @click="productTab = 'top'"
              >
                熱銷排行
              </button>
              <button
                type="button"
                class="px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer"
                :class="productTab === 'low' ? 'bg-[#F2994A] text-white' : 'text-[#5A6B75]'"
                @click="productTab = 'low'"
              >
                低庫存
              </button>
            </div>
          </div>

          <div v-if="displayedProducts.length === 0" class="flex-1 flex items-center justify-center text-xs text-[#8FA0AA] py-10">
            {{ productTab === "top" ? "尚無銷售紀錄" : "目前無低庫存商品" }}
          </div>

          <ul v-else class="space-y-2.5">
            <li
              v-for="item in displayedProducts"
              :key="item.id || item.name"
              class="flex items-center gap-3 bg-white rounded-2xl p-2.5 border border-[#EDF3F5]"
            >
              <div class="w-10 h-10 rounded-xl overflow-hidden bg-[#F3F7F9] shrink-0 flex items-center justify-center">
                <lazy-image
                  v-if="item.image_url"
                  :path="item.image_url"
                  :width="80"
                  :height="80"
                  class="w-full h-full object-cover"
                  :alt="item.name"
                />
                <fa-icon v-else icon="cookie-bite" class="text-[#B8C6CE] text-sm" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-xs font-semibold text-[#1C2B33] truncate">{{ item.name }}</p>
                <p class="text-[11px] text-[#8FA0AA] tabular-nums">{{ formatPrice(item.price) }}</p>
              </div>
              <span
                v-if="productTab === 'top'"
                class="px-2.5 py-1 rounded-xl bg-[#E4F2F6] text-[#2A728D] text-xs font-bold tabular-nums shrink-0"
              >
                售 {{ item.sold }}
              </span>
              <span
                v-else
                class="px-2.5 py-1 rounded-xl text-xs font-bold tabular-nums shrink-0"
                :class="item.stock <= 0 ? 'bg-[#FDECEF] text-[#CF3E4B]' : 'bg-[#FCE0CF] text-[#B85A18]'"
              >
                {{ item.stock <= 0 ? "售完" : `剩 ${item.stock}` }}
              </span>
            </li>
          </ul>
        </div>

        <!-- Card 3: Recent Orders -->
        <div class="lg:col-span-4 rounded-[22px] bg-[#F7FAFB] border border-[#E6EFF2] p-5 flex flex-col">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-bold text-[#1C2B33]">近期訂單動態</h2>
            <router-link to="/admin/orders" class="text-xs font-semibold text-[#2A728D] hover:underline">
              查看全部
            </router-link>
          </div>

          <div v-if="summary.recent_orders.length === 0" class="flex-1 flex items-center justify-center text-xs text-[#8FA0AA] py-10">
            目前尚無訂單
          </div>

          <ul v-else class="space-y-2.5">
            <li
              v-for="ord in summary.recent_orders"
              :key="ord.id"
              class="flex items-center justify-between gap-3 bg-white rounded-2xl p-3 border border-[#EDF3F5]"
            >
              <div class="min-w-0">
                <p class="text-xs font-semibold text-[#1C2B33] truncate">
                  {{ ord.name }}
                  <span class="text-[#8FA0AA] font-normal ml-1">{{ ord.item_count }} 件</span>
                </p>
                <p class="text-[11px] text-[#8FA0AA] tabular-nums mt-0.5">
                  {{ ord.created_at ? getDateTimeString(ord.created_at) : "—" }}
                </p>
              </div>
              <div class="text-right shrink-0">
                <p class="text-xs font-bold text-[#1C2B33] tabular-nums">{{ formatPrice(ord.total_price) }}</p>
                <span
                  class="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                  :class="orderBadgeClass(ord)"
                >
                  {{ orderBadgeText(ord) }}
                </span>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { getAdminDashboardApi } from "@/request/dashboard";
import type { DashboardSummary, RecentOrderSummary } from "@/types/dashboard";
import { useToast } from "@/composables/useToast";
import { formatPrice } from "@/utils/format";
import { getDateTimeString } from "@/utils/day";
import LazyImage from "@/components/lazyImage.vue";

defineOptions({ name: "AdminDashboardPage" });

const toast = useToast();

const summary = ref<DashboardSummary | null>(null);
const isLoading = ref(true);
const productTab = ref<"top" | "low">("top");

const completionRate = computed(() => {
  if (!summary.value || summary.value.active_orders === 0) return 0;
  return Math.round((summary.value.completed_orders / summary.value.active_orders) * 100);
});

const gaugeFilled = computed(() => Math.round((completionRate.value / 100) * 107));

const maxMonthlyRevenue = computed(() => {
  if (!summary.value) return 1;
  return Math.max(1, ...summary.value.monthly_revenue.map((m) => m.revenue));
});

const barHeight = (revenue: number) => {
  if (revenue <= 0) return "6%";
  const pct = Math.max(12, Math.round((revenue / maxMonthlyRevenue.value) * 100));
  return `${pct}%`;
};

const displayedProducts = computed(() => {
  if (!summary.value) return [];
  return productTab.value === "top" ? summary.value.top_products : summary.value.low_stock_products;
});

const orderBadgeText = (ord: RecentOrderSummary) => {
  if (!ord.is_enabled) return "已取消";
  if (ord.is_paid && ord.is_picked) return "已完成";
  if (!ord.is_paid) return "待付款";
  return "待取貨";
};

const orderBadgeClass = (ord: RecentOrderSummary) => {
  if (!ord.is_enabled) return "bg-[#FDECEF] text-[#CF3E4B]";
  if (ord.is_paid && ord.is_picked) return "bg-[#E6F7F1] text-[#1A8F6B]";
  if (!ord.is_paid) return "bg-[#FEF0E3] text-[#C96A1B]";
  return "bg-[#E4F2F6] text-[#2A728D]";
};

const fetchDashboard = async () => {
  isLoading.value = true;
  try {
    summary.value = await getAdminDashboardApi();
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "載入總覽資料失敗");
  } finally {
    isLoading.value = false;
  }
};

fetchDashboard();
</script>
