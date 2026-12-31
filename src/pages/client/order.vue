<template>
  <div class="space-y-6">
    <CheckoutSteps :current="submittedOrder ? 3 : 2" />

    <!-- Step 3: Order Confirmed Card (for COD / Pickup Payment) -->
    <div
      v-if="submittedOrder"
      class="max-w-xl mx-auto rounded-3xl bg-white border border-[#E8EEF0] shadow-[0_12px_36px_rgba(28,43,51,0.06)] p-6 sm:p-10 text-center"
    >
      <div class="w-16 h-16 rounded-full bg-[#E6F7F1] text-[#1A8F6B] flex items-center justify-center mx-auto">
        <fa-icon icon="circle-check" class="text-3xl" />
      </div>

      <h1 class="text-2xl font-bold text-[#1C2B33] mt-5">訂單已成立！</h1>
      <p class="text-sm text-[#5A6B75] mt-2 leading-relaxed">
        我們已收到您的訂單，請保存以下訂單編號，日後可使用「訂單編號」與「電子郵件」查詢進度。
      </p>

      <div class="mt-6 rounded-2xl bg-[#F7F9FA] border border-[#E5ECEF] p-5 text-left space-y-3 text-xs sm:text-sm">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[#8FA0AA]">訂單編號</span>
          <div class="flex items-center gap-2">
            <span class="font-mono font-bold text-[#477182]">{{ submittedOrder.id }}</span>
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

        <div class="flex items-center justify-between gap-2">
          <span class="text-[#8FA0AA]">取貨方式</span>
          <span class="font-medium text-[#1C2B33]">{{ submittedOrder.deliveryMethod === "delivery" ? "宅配到府" : "門市自取" }}</span>
        </div>

        <div class="flex items-center justify-between gap-2">
          <span class="text-[#8FA0AA]">付款方式</span>
          <span class="font-medium text-[#1C2B33]">取貨付款（待付款）</span>
        </div>

        <div class="flex items-center justify-between gap-2 pt-3 border-t border-[#E5ECEF]">
          <span class="font-semibold text-[#1C2B33]">應付總金額</span>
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

    <!-- Step 2: 3-Card Structured Checkout Form -->
    <form v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" @submit.prevent="handleSubmit">
      <!-- Left: 3 Breathable Section Cards -->
      <div class="lg:col-span-7 space-y-5">
        <div
          v-if="errorMessage"
          role="alert"
          class="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-[#FDECEF] border border-[#F7C5CE] text-[#A82734] text-sm"
        >
          <fa-icon icon="circle-exclamation" class="mt-0.5 shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Section 1: Contact Info -->
        <section class="rounded-2xl border border-[#E8EEF0] bg-white p-5 sm:p-6 space-y-4">
          <div class="flex items-center gap-2.5">
            <span class="w-6 h-6 rounded-full bg-[#477182] text-white text-xs font-bold flex items-center justify-center">1</span>
            <h2 class="text-base font-bold text-[#1C2B33]">聯絡資訊</h2>
            <span class="text-[11px] text-[#8FA0AA] ml-auto">個資經 AES-256 加密儲存</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <base-input v-model="form.name" label="訂購人姓名" placeholder="請輸入您的姓名" required />
            <base-input v-model="form.phone" label="聯絡電話" type="tel" placeholder="例如：0912345678" required />
          </div>
          <base-input
            v-model="form.mail"
            label="電子郵件"
            type="email"
            placeholder="example@email.com（查詢訂單與模擬付款用）"
            required
          />
        </section>

        <!-- Section 2: Delivery Method (Progressive Disclosure for Address) -->
        <section class="rounded-2xl border border-[#E8EEF0] bg-white p-5 sm:p-6 space-y-4">
          <div class="flex items-center gap-2.5">
            <span class="w-6 h-6 rounded-full bg-[#477182] text-white text-xs font-bold flex items-center justify-center">2</span>
            <h2 class="text-base font-bold text-[#1C2B33]">取貨與配送方式</h2>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              class="p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3"
              :class="
                form.deliveryMethod === 'pickup'
                  ? 'border-[#477182] bg-[#477182]/5 ring-2 ring-[#477182]/15'
                  : 'border-[#E5ECEF] hover:border-[#C2D3DB]'
              "
              @click="form.deliveryMethod = 'pickup'"
            >
              <span
                class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                :class="form.deliveryMethod === 'pickup' ? 'bg-[#477182] text-white' : 'bg-[#F4F7F9] text-[#5A6B75]'"
              >
                <fa-icon icon="store" class="text-sm" />
              </span>
              <div>
                <p class="text-sm font-bold text-[#1C2B33]">門市自取</p>
                <p class="text-xs text-[#8FA0AA] mt-0.5">免運費，下單後依備註時段取貨</p>
              </div>
            </button>

            <button
              type="button"
              class="p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3"
              :class="
                form.deliveryMethod === 'delivery'
                  ? 'border-[#477182] bg-[#477182]/5 ring-2 ring-[#477182]/15'
                  : 'border-[#E5ECEF] hover:border-[#C2D3DB]'
              "
              @click="form.deliveryMethod = 'delivery'"
            >
              <span
                class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                :class="form.deliveryMethod === 'delivery' ? 'bg-[#477182] text-white' : 'bg-[#F4F7F9] text-[#5A6B75]'"
              >
                <fa-icon icon="truck" class="text-sm" />
              </span>
              <div>
                <p class="text-sm font-bold text-[#1C2B33]">宅配到府</p>
                <p class="text-xs text-[#8FA0AA] mt-0.5">運費 $120，折後滿 $1,000 免運</p>
              </div>
            </button>
          </div>

          <!-- Address field only shown when Delivery is chosen -->
          <div v-if="form.deliveryMethod === 'delivery'" class="pt-1">
            <base-input
              v-model="form.address"
              label="收件地址"
              placeholder="請輸入完整縣市、區、街道與門牌號碼"
              required
            />
          </div>
        </section>

        <!-- Section 3: Payment Method & Note -->
        <section class="rounded-2xl border border-[#E8EEF0] bg-white p-5 sm:p-6 space-y-4">
          <div class="flex items-center gap-2.5">
            <span class="w-6 h-6 rounded-full bg-[#477182] text-white text-xs font-bold flex items-center justify-center">3</span>
            <h2 class="text-base font-bold text-[#1C2B33]">付款方式與備註</h2>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              class="p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3"
              :class="
                form.paymentMethod === 'mock_card'
                  ? 'border-[#477182] bg-[#477182]/5 ring-2 ring-[#477182]/15'
                  : 'border-[#E5ECEF] hover:border-[#C2D3DB]'
              "
              @click="form.paymentMethod = 'mock_card'"
            >
              <span
                class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                :class="form.paymentMethod === 'mock_card' ? 'bg-[#477182] text-white' : 'bg-[#F4F7F9] text-[#5A6B75]'"
              >
                <fa-icon icon="credit-card" class="text-sm" />
              </span>
              <div>
                <p class="text-sm font-bold text-[#1C2B33]">線上付款（Demo）</p>
                <p class="text-xs text-[#8FA0AA] mt-0.5">進入模擬刷卡 / LINE Pay 結帳頁</p>
              </div>
            </button>

            <button
              type="button"
              class="p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3"
              :class="
                form.paymentMethod === 'cod'
                  ? 'border-[#477182] bg-[#477182]/5 ring-2 ring-[#477182]/15'
                  : 'border-[#E5ECEF] hover:border-[#C2D3DB]'
              "
              @click="form.paymentMethod = 'cod'"
            >
              <span
                class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                :class="form.paymentMethod === 'cod' ? 'bg-[#477182] text-white' : 'bg-[#F4F7F9] text-[#5A6B75]'"
              >
                <fa-icon icon="dollar-sign" class="text-sm" />
              </span>
              <div>
                <p class="text-sm font-bold text-[#1C2B33]">取貨付款</p>
                <p class="text-xs text-[#8FA0AA] mt-0.5">取貨或收件時以現金付款</p>
              </div>
            </button>
          </div>

          <base-input
            v-model="form.note"
            label="訂單備註（選填）"
            placeholder="例如：預計取貨日期時段、減糖或客製需求"
            multiline
          />
        </section>
      </div>

      <!-- Right: Order Summary + Coupon Box -->
      <aside class="lg:col-span-5 rounded-2xl bg-[#F7F9FA] border border-[#E8EEF0] p-6 space-y-5 lg:sticky lg:top-24">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-bold text-[#1C2B33]">訂購商品明細</h2>
          <span class="text-xs text-[#8FA0AA] tabular-nums">共 {{ products.length }} 項</span>
        </div>

        <ul class="divide-y divide-[#E5ECEF]">
          <li v-for="item in products" :key="item.id" class="py-3 first:pt-0 flex items-center gap-3">
            <lazy-image
              :path="item.image"
              :width="140"
              :height="140"
              :alt="item.name"
              class="w-14 h-14 rounded-xl shrink-0 object-cover bg-white"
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

        <!-- Coupon Input Box -->
        <div class="pt-3 border-t border-[#E2ECEF] space-y-2">
          <label for="checkout-coupon" class="text-xs font-semibold text-[#5A6B75]">優惠券代碼</label>
          <div v-if="appliedCoupon" class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#E6F7F1] border border-[#B6E8D6]">
            <div class="min-w-0">
              <p class="text-xs font-bold text-[#136E52] truncate">
                <fa-icon icon="ticket" class="mr-1.5" />
                {{ appliedCoupon.code }}（{{ appliedCoupon.percent }} 折）
              </p>
              <p class="text-[11px] text-[#1A8F6B] mt-0.5">已折抵 {{ formatPrice(appliedCoupon.discount_amount) }}</p>
            </div>
            <button
              type="button"
              aria-label="移除優惠券"
              class="text-[#136E52] hover:text-[#CF3E4B] cursor-pointer p-1"
              @click="handleRemoveCoupon"
            >
              <fa-icon icon="xmark" class="text-xs" />
            </button>
          </div>

          <div v-else class="flex gap-2">
            <input
              id="checkout-coupon"
              v-model="couponInput"
              type="text"
              placeholder="輸入優惠代碼"
              class="flex-1 h-10 px-3.5 rounded-xl bg-white border border-[#E2ECEF] text-sm text-[#1C2B33] outline-none focus:border-[#477182]"
            />
            <button
              type="button"
              :disabled="validatingCoupon || !couponInput.trim()"
              class="h-10 px-4 rounded-xl bg-[#477182] hover:bg-[#365867] text-white text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0 transition-colors"
              @click="handleApplyCoupon"
            >
              {{ validatingCoupon ? "驗證中" : "套用" }}
            </button>
          </div>
          <p v-if="couponError" class="text-xs text-[#CF3E4B]">{{ couponError }}</p>
        </div>

        <!-- Totals Breakdown -->
        <div class="space-y-2 pt-3 border-t border-[#E2ECEF] text-sm tabular-nums">
          <div class="flex justify-between text-[#5A6B75]">
            <span>商品小計</span>
            <span>{{ formatPrice(subtotal) }}</span>
          </div>
          <div v-if="discountAmount > 0" class="flex justify-between text-[#1A8F6B] font-medium">
            <span>優惠券折抵</span>
            <span>-{{ formatPrice(discountAmount) }}</span>
          </div>
          <div class="flex justify-between text-[#5A6B75]">
            <span>運費（{{ form.deliveryMethod === "delivery" ? "宅配" : "自取" }}）</span>
            <span>{{ shippingFee === 0 ? "免運" : formatPrice(shippingFee) }}</span>
          </div>
          <p
            v-if="form.deliveryMethod === 'delivery' && shippingFee > 0"
            class="text-[11px] text-[#A67C52] bg-[#FAF3EB] rounded-lg px-2.5 py-1.5"
          >
            折後再滿 {{ formatPrice(1000 - discountedSubtotal) }} 即享宅配免運！
          </p>
        </div>

        <div class="flex justify-between items-baseline pt-3 border-t border-[#E2ECEF]">
          <span class="text-sm font-semibold text-[#1C2B33]">實付總計</span>
          <span class="text-2xl font-bold text-[#477182] tabular-nums">{{ formatPrice(grandTotal) }}</span>
        </div>

        <div class="space-y-2.5 pt-1">
          <button
            type="submit"
            :disabled="isSubmitting"
            class="w-full h-12 rounded-full bg-[#477182] hover:bg-[#365867] active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(71,113,130,0.22)]"
          >
            <fa-icon v-if="isSubmitting" icon="spinner" class="animate-spin text-xs" />
            <span>
              {{
                isSubmitting
                  ? "正在建立訂單..."
                  : form.paymentMethod === "mock_card"
                    ? `前往模擬付款（${formatPrice(grandTotal)}）`
                    : `確認送出訂單（${formatPrice(grandTotal)}）`
              }}
            </span>
          </button>

          <router-link
            to="/cart"
            class="w-full h-10 rounded-full text-[#5A6B75] hover:text-[#1C2B33] text-xs font-medium inline-flex items-center justify-center transition-colors"
          >
            返回購物車修改
          </router-link>
        </div>
      </aside>
    </form>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onBeforeMount } from "vue";
import { useRouter } from "vue-router";
import type { Product } from "@/types/product";
import type { DeliveryMethod, PaymentMethod } from "@/types/order";
import { createOrderApi } from "@/request/order";
import { validateCouponApi, type CouponValidationResult } from "@/request/coupon";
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
  deliveryMethod: DeliveryMethod;
  totalPrice: number;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DELIVERY_FEE = 120;
const FREE_SHIPPING_THRESHOLD = 1000;

const router = useRouter();
const cartStore = useCartStore();
const toast = useToast();

const form = ref<{
  name: string;
  phone: string;
  mail: string;
  deliveryMethod: DeliveryMethod;
  address: string;
  paymentMethod: PaymentMethod;
  note: string;
}>({
  name: "",
  phone: "",
  mail: "",
  deliveryMethod: "pickup",
  address: "",
  paymentMethod: "mock_card",
  note: "",
});

const products = ref<ProductExtend[]>([]);
const isSubmitting = ref(false);
const errorMessage = ref("");
const submittedOrder = ref<SubmittedOrderSummary | null>(null);

const couponInput = ref("");
const validatingCoupon = ref(false);
const couponError = ref("");
const appliedCoupon = ref<CouponValidationResult | null>(null);

const subtotal = computed(() => products.value.reduce((acc, item) => acc + item.total, 0));
const discountAmount = computed(() => appliedCoupon.value?.discount_amount || 0);
const discountedSubtotal = computed(() => Math.max(0, subtotal.value - discountAmount.value));
const shippingFee = computed(() => {
  if (form.value.deliveryMethod !== "delivery") return 0;
  return discountedSubtotal.value >= FREE_SHIPPING_THRESHOLD ? 0 : DELIVERY_FEE;
});
const grandTotal = computed(() => discountedSubtotal.value + shippingFee.value);

const handleApplyCoupon = async () => {
  const code = couponInput.value.trim();
  if (!code) return;
  couponError.value = "";
  validatingCoupon.value = true;
  try {
    const result = await validateCouponApi(code, subtotal.value);
    appliedCoupon.value = result;
    toast.success(`已套用優惠券「${result.name || result.code}」`);
  } catch (error: any) {
    appliedCoupon.value = null;
    couponError.value = error?.response?.data?.message || "優惠券代碼無效或已過期";
  } finally {
    validatingCoupon.value = false;
  }
};

const handleRemoveCoupon = () => {
  appliedCoupon.value = null;
  couponInput.value = "";
  couponError.value = "";
};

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
  const phone = form.value.phone.trim();
  const mail = form.value.mail.trim();
  const address = form.value.address.trim();
  const note = form.value.note.trim();

  if (!name || !phone || !mail) {
    errorMessage.value = "請填寫完整的姓名、聯絡電話與電子郵件";
    return;
  }
  if (!EMAIL_PATTERN.test(mail)) {
    errorMessage.value = "請輸入正確格式的電子郵件";
    return;
  }
  if (form.value.deliveryMethod === "delivery" && !address) {
    errorMessage.value = "選擇宅配到府時請填寫收件地址";
    return;
  }

  isSubmitting.value = true;
  try {
    const response = await createOrderApi({
      name,
      phone,
      mail,
      delivery_method: form.value.deliveryMethod,
      ...(form.value.deliveryMethod === "delivery" ? { address } : {}),
      payment_method: form.value.paymentMethod,
      ...(appliedCoupon.value ? { coupon_code: appliedCoupon.value.code } : {}),
      ...(note ? { note } : {}),
      products: products.value.map((item) => ({
        product_id: item.id,
        count: item.quantity,
      })),
    });

    if (response.code !== 0 || !response.data) {
      errorMessage.value = response.message || "訂單建立失敗，請稍後再試";
      return;
    }

    localStorage.removeItem("cart-selected");
    const cart: Cart[] = JSON.parse(localStorage.getItem("cart") || "[]");
    const reserveCart = cart.filter((item: Cart) => !products.value.find((product) => product.id === item.productId));
    localStorage.setItem("cart", JSON.stringify(reserveCart));
    cartStore.initCart();

    const created = response.data;
    if (form.value.paymentMethod === "mock_card" || form.value.paymentMethod === "mock_linepay") {
      sessionStorage.setItem(
        "demo-pay-context",
        JSON.stringify({
          id: created.id,
          mail,
          totalPrice: created.total_price,
          subtotal: created.subtotal,
          discountAmount: created.discount_amount || 0,
          shippingFee: created.shipping_fee || 0,
          itemCount: products.value.reduce((sum, p) => sum + p.quantity, 0),
        }),
      );
      router.push({ path: `/order/pay/${created.id}`, query: { mail } });
      return;
    }

    submittedOrder.value = {
      id: created.id,
      name,
      mail,
      deliveryMethod: form.value.deliveryMethod,
      totalPrice: created.total_price,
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
