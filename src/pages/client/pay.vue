<template>
  <div class="max-w-xl mx-auto space-y-6">
    <CheckoutSteps :current="paymentState === 'success' ? 3 : 2" />

    <!-- Demo Mode Banner -->
    <div class="flex items-start gap-3 px-4 py-3 rounded-2xl bg-[#FCE0CF]/75 border border-[#F3C5A8] text-[#7D4417] text-xs">
      <fa-icon icon="triangle-exclamation" class="mt-0.5 text-[#D97724] shrink-0" />
      <p class="leading-relaxed">
        <strong>Demo 模擬金流環境</strong>：本頁僅供電商完整結帳流程展示，不會進行任何真實扣款，亦不會將測試卡號傳送或儲存至伺服器。
      </p>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="rounded-3xl bg-[#F7F9FA] h-80 animate-pulse"></div>

    <!-- Payment Success Confirmation -->
    <div
      v-else-if="paymentState === 'success' && orderInfo"
      class="rounded-3xl bg-white border border-[#E8EEF0] shadow-[0_12px_36px_rgba(28,43,51,0.06)] p-6 sm:p-10 text-center"
    >
      <div class="w-16 h-16 rounded-full bg-[#E6F7F1] text-[#1A8F6B] flex items-center justify-center mx-auto">
        <fa-icon icon="circle-check" class="text-3xl" />
      </div>

      <h1 class="text-2xl font-bold text-[#1C2B33] mt-5">模擬付款成功！</h1>
      <p class="text-sm text-[#5A6B75] mt-2 leading-relaxed">
        訂單已更新為「已付款」，請保存訂單編號以隨時查詢備貨與取貨進度。
      </p>

      <div class="mt-6 rounded-2xl bg-[#F7F9FA] border border-[#E5ECEF] p-5 text-left space-y-3 text-xs sm:text-sm">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[#8FA0AA]">訂單編號</span>
          <div class="flex items-center gap-2">
            <span class="font-mono font-bold text-[#477182]">{{ orderInfo.id }}</span>
            <button
              type="button"
              class="h-7 px-2.5 rounded-lg bg-white border border-[#DCE5E9] hover:border-[#477182] text-xs font-medium text-[#477182] flex items-center gap-1 cursor-pointer"
              @click="handleCopyOrderId"
            >
              <fa-icon icon="copy" class="text-[11px]" />
              <span>複製</span>
            </button>
          </div>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-[#8FA0AA]">付款方式</span>
          <span class="font-medium text-[#1C2B33]">{{ selectedMethod === "mock_linepay" ? "模擬 LINE Pay" : "模擬信用卡" }}</span>
        </div>
        <div class="flex items-center justify-between pt-3 border-t border-[#E5ECEF]">
          <span class="font-semibold text-[#1C2B33]">實付金額</span>
          <span class="text-xl font-bold text-[#477182] tabular-nums">{{ formatPrice(orderInfo.totalPrice) }}</span>
        </div>
      </div>

      <div class="mt-7 flex flex-col sm:flex-row justify-center gap-3">
        <router-link
          :to="{ path: '/order/history', query: { id: orderInfo.id, mail: orderInfo.mail } }"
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

    <!-- Payment Declined Simulation -->
    <div
      v-else-if="paymentState === 'failed' && orderInfo"
      class="rounded-3xl bg-white border border-[#F7C5CE] shadow-[0_12px_36px_rgba(28,43,51,0.06)] p-6 sm:p-10 text-center"
    >
      <div class="w-16 h-16 rounded-full bg-[#FDECEF] text-[#CF3E4B] flex items-center justify-center mx-auto">
        <fa-icon icon="circle-exclamation" class="text-3xl" />
      </div>

      <h1 class="text-2xl font-bold text-[#1C2B33] mt-5">模擬付款失敗</h1>
      <p class="text-sm text-[#5A6B75] mt-2 leading-relaxed">
        此為模擬銀行授權失敗情境。您的訂單（<span class="font-mono font-semibold">#{{ orderInfo.id }}</span>）仍保留為「待付款」，不會重複扣庫存，可立即重新嘗試。
      </p>

      <div class="mt-7 flex flex-col sm:flex-row justify-center gap-3">
        <button
          type="button"
          class="w-full sm:w-auto px-7 h-11 rounded-full bg-[#477182] hover:bg-[#365867] text-white text-sm font-semibold cursor-pointer transition-colors"
          @click="paymentState = 'ready'"
        >
          重新嘗試付款
        </button>
        <router-link
          :to="{ path: '/order/history', query: { id: orderInfo.id, mail: orderInfo.mail } }"
          class="w-full sm:w-auto px-6 h-11 rounded-full bg-white hover:bg-[#F4F7F9] text-[#5A6B75] border border-[#DCE5E9] text-sm font-semibold inline-flex items-center justify-center transition-colors"
        >
          稍後再付，先查訂單
        </router-link>
      </div>
    </div>

    <!-- Payment Checkout Card -->
    <div
      v-else-if="orderInfo"
      class="rounded-3xl bg-white border border-[#E8EEF0] shadow-[0_12px_36px_rgba(28,43,51,0.06)] overflow-hidden"
    >
      <div class="px-6 py-5 bg-[#F7F9FA] border-b border-[#E8EEF0] flex items-center justify-between gap-4">
        <div>
          <p class="text-xs text-[#8FA0AA]">模擬付款訂單</p>
          <p class="text-sm font-mono font-bold text-[#1C2B33] mt-0.5">#{{ orderInfo.id }}</p>
        </div>
        <div class="text-right">
          <p class="text-xs text-[#8FA0AA]">應付金額</p>
          <p class="text-2xl font-bold text-[#477182] tabular-nums">{{ formatPrice(orderInfo.totalPrice) }}</p>
        </div>
      </div>

      <div class="p-6 space-y-5">
        <!-- Method Switcher -->
        <div class="grid grid-cols-2 gap-2.5 p-1 rounded-2xl bg-[#F4F7F9]">
          <button
            type="button"
            class="h-10 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer"
            :class="selectedMethod === 'mock_card' ? 'bg-white text-[#477182] shadow-xs' : 'text-[#5A6B75]'"
            @click="selectedMethod = 'mock_card'"
          >
            模擬信用卡
          </button>
          <button
            type="button"
            class="h-10 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer"
            :class="selectedMethod === 'mock_linepay' ? 'bg-white text-[#1A8F6B] shadow-xs' : 'text-[#5A6B75]'"
            @click="selectedMethod = 'mock_linepay'"
          >
            模擬 LINE Pay
          </button>
        </div>

        <!-- Dummy Credit Card Visual (Pure Frontend Display) -->
        <div v-if="selectedMethod === 'mock_card'" class="space-y-4">
          <div class="rounded-2xl admin-hero-gradient text-white p-5 space-y-5 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold tracking-wider text-white/80">SUSHOP DEMO CARD</span>
              <fa-icon icon="credit-card" class="text-lg text-white/85" />
            </div>
            <p class="text-lg sm:text-xl font-mono tracking-widest tabular-nums">4242 •••• •••• 4242</p>
            <div class="flex items-center justify-between text-xs text-white/80 font-mono">
              <span>DEMO TEST USER</span>
              <span>EXP 12/28 · CVC 123</span>
            </div>
          </div>
          <p class="text-[11px] text-[#8FA0AA] text-center">已自動填入測試卡片，點擊下方按鈕即可測試付款結果</p>
        </div>

        <!-- Dummy LINE Pay Visual -->
        <div v-else class="rounded-2xl bg-[#E6F7F1] border border-[#B6E8D6] p-6 text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-[#1A8F6B] text-white flex items-center justify-center mx-auto text-lg font-bold">
            L
          </div>
          <p class="text-sm font-bold text-[#136E52]">模擬行動支付授權</p>
          <p class="text-xs text-[#1A8F6B]">無需掃描或登入真實帳戶，直接點擊下方測試按鈕即可模擬回呼結果</p>
        </div>

        <div
          v-if="errorMessage"
          role="alert"
          class="px-4 py-3 rounded-xl bg-[#FDECEF] border border-[#F7C5CE] text-[#A82734] text-xs sm:text-sm"
        >
          {{ errorMessage }}
        </div>

        <!-- 3 Demo Outcome Controls -->
        <div class="space-y-2.5 pt-2">
          <button
            type="button"
            :disabled="isPaying"
            class="w-full h-12 rounded-full bg-[#477182] hover:bg-[#365867] active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(71,113,130,0.22)]"
            @click="handleMockPaySuccess"
          >
            <fa-icon v-if="isPaying" icon="spinner" class="animate-spin text-xs" />
            <span>{{ isPaying ? "處理模擬授權中..." : "模擬付款成功" }}</span>
          </button>

          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              :disabled="isPaying"
              class="h-10 rounded-full bg-[#FDECEF] hover:bg-[#FAD6DD] text-[#CF3E4B] text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              @click="handleMockPayFail"
            >
              模擬付款失敗
            </button>
            <router-link
              :to="{ path: '/order/history', query: { id: orderInfo.id, mail: orderInfo.mail } }"
              class="h-10 rounded-full bg-[#F4F7F9] hover:bg-[#E7EFF2] text-[#5A6B75] text-xs font-semibold inline-flex items-center justify-center transition-colors"
            >
              稍後再付款
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Missing Order Context Fallback -->
    <div v-else class="rounded-3xl bg-[#F7F9FA] border border-[#E8EEF0] p-10 text-center space-y-4">
      <p class="text-base font-semibold text-[#1C2B33]">無法取得待付款訂單資訊</p>
      <p class="text-xs text-[#8FA0AA]">請先前往訂單查詢頁，輸入訂單編號與電子郵件後再進入付款。</p>
      <router-link
        to="/order/history"
        class="inline-flex items-center justify-center px-6 h-10 rounded-full bg-[#477182] text-white text-sm font-semibold"
      >
        前往訂單查詢
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { lookupOrderApi, mockPayOrderApi } from "@/request/order";
import { useToast } from "@/composables/useToast";
import { formatPrice } from "@/utils/format";
import CheckoutSteps from "@/components/client/checkoutSteps.vue";

defineOptions({ name: "ClientOrderPayPage" });

type PayOrderInfo = {
  id: string;
  mail: string;
  totalPrice: number;
};

const route = useRoute();
const toast = useToast();

const isLoading = ref(true);
const isPaying = ref(false);
const errorMessage = ref("");
const paymentState = ref<"ready" | "success" | "failed">("ready");
const selectedMethod = ref<"mock_card" | "mock_linepay">("mock_card");
const orderInfo = ref<PayOrderInfo | null>(null);

const loadOrderContext = async () => {
  isLoading.value = true;
  const orderId = String(route.params.id || "").trim();
  const queryMail = String(route.query.mail || "").trim();

  // Try session context first (right after checkout)
  try {
    const raw = sessionStorage.getItem("demo-pay-context");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.id === orderId && parsed.mail) {
        orderInfo.value = {
          id: parsed.id,
          mail: parsed.mail,
          totalPrice: Number(parsed.totalPrice || 0),
        };
        isLoading.value = false;
        return;
      }
    }
  } catch {
    // ignore storage parse failure
  }

  // Fallback: fetch sanitized order via id + mail query params
  if (orderId && queryMail) {
    try {
      const res = await lookupOrderApi(orderId, queryMail);
      if (res.data) {
        orderInfo.value = {
          id: res.data.id,
          mail: queryMail,
          totalPrice: res.data.total_price,
        };
        if (res.data.is_paid) {
          paymentState.value = "success";
        }
      }
    } catch {
      orderInfo.value = null;
    }
  }
  isLoading.value = false;
};

const handleMockPaySuccess = async () => {
  if (!orderInfo.value) return;
  errorMessage.value = "";
  isPaying.value = true;
  try {
    const res = await mockPayOrderApi(orderInfo.value.id, {
      mail: orderInfo.value.mail,
      payment_method: selectedMethod.value,
    });
    if (res.code !== 0) {
      errorMessage.value = res.message || "模擬付款失敗";
      return;
    }
    sessionStorage.removeItem("demo-pay-context");
    paymentState.value = "success";
    toast.success("模擬付款完成！");
  } catch (error: any) {
    errorMessage.value = error?.response?.data?.message || "模擬付款處理失敗，請稍後再試";
  } finally {
    isPaying.value = false;
  }
};

const handleMockPayFail = () => {
  paymentState.value = "failed";
};

const handleCopyOrderId = async () => {
  if (!orderInfo.value?.id) return;
  try {
    await navigator.clipboard.writeText(orderInfo.value.id);
    toast.success("已複製訂單編號");
  } catch {
    toast.info(`訂單編號：${orderInfo.value.id}`);
  }
};

onMounted(loadOrderContext);
</script>
