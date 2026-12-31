<template>
  <div class="min-h-dvh admin-shell-gradient flex items-center justify-center p-4 sm:p-6 lg:p-10">
    <div
      class="w-full max-w-[920px] bg-white rounded-[28px] shadow-[0_24px_64px_rgba(20,42,54,0.28)] overflow-hidden grid grid-cols-1 md:grid-cols-12 p-3 gap-3"
    >
      <!-- Left Visual Brand Panel -->
      <div
        class="md:col-span-5 admin-hero-gradient rounded-[22px] p-5 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden md:min-h-[520px]"
      >
        <!-- Soft decorative circles inspired by minimalist editorial dashboard -->
        <div class="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/10"></div>
        <div class="pointer-events-none absolute bottom-16 -left-10 w-36 h-36 rounded-full bg-[#FCE0CF]/20"></div>

        <div class="relative z-10 flex items-center gap-3">
          <div class="w-11 h-11 rounded-full bg-white text-[#2A728D] flex items-center justify-center shadow-sm">
            <fa-icon icon="stroopwafel" class="text-lg" />
          </div>
          <div>
            <p class="text-lg font-bold tracking-tight leading-none">SuShop</p>
            <p class="text-xs text-white/75 mt-1">Admin Console</p>
          </div>
        </div>

        <div class="relative z-10 my-4 md:my-0">
          <h1 class="text-xl sm:text-3xl font-bold leading-snug tracking-tight">
            輕鬆掌握商品、庫存與每一筆訂單
          </h1>
          <p class="text-xs sm:text-sm text-white/85 mt-2 sm:mt-3 leading-relaxed">
            統一管理商品上架、分類、廣告輪播、優惠活動與即時訂單處理流程。
          </p>
        </div>

        <!-- Warm Peach Highlight Card -->
        <div class="relative z-10 bg-[#FCE0CF] text-[#1C2B33] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-sm">
          <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F2994A] text-white flex items-center justify-center shrink-0">
            <fa-icon icon="lock" class="text-sm" />
          </div>
          <div class="min-w-0">
            <p class="text-xs font-semibold text-[#1C2B33]">管理員專屬通道</p>
            <p class="text-[11px] text-[#5A6B75] mt-0.5 leading-snug">需具備管理員授權權限方可進入</p>
          </div>
        </div>
      </div>

      <!-- Right Form Panel -->
      <div class="md:col-span-7 flex flex-col justify-center px-5 py-7 sm:px-9 sm:py-10">
        <div class="max-w-sm w-full mx-auto">
          <div class="mb-7">
            <h2 class="text-2xl font-bold text-[#1C2B33] tracking-tight">歡迎回來</h2>
            <p class="text-sm text-[#5A6B75] mt-1.5">請使用管理員帳號登入 SuShop 後台</p>
          </div>

          <!-- Error Banner -->
          <div
            v-if="returnError"
            role="alert"
            class="mb-5 flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#FDECEF] border border-[#F7C5CE] text-[#A82734] text-sm"
          >
            <fa-icon icon="circle-exclamation" class="mt-0.5 shrink-0" />
            <span class="leading-snug">{{ returnErrorMessage }}</span>
          </div>

          <form class="space-y-4" @submit.prevent="login">
            <div>
              <label for="inputEmail" class="block text-xs font-semibold text-[#5A6B75] mb-1.5">電子信箱</label>
              <div
                class="flex items-center gap-2.5 px-3.5 h-11 rounded-xl bg-[#F3F7F9] border border-[#E2ECEF] focus-within:bg-white focus-within:border-[#2A728D] focus-within:ring-2 focus-within:ring-[#2A728D]/15 transition-all"
              >
                <fa-icon icon="envelope" class="text-sm text-[#8FA0AA]" />
                <input
                  id="inputEmail"
                  v-model="user.username"
                  type="email"
                  autocomplete="email"
                  placeholder="admin@example.com"
                  required
                  autofocus
                  class="w-full bg-transparent text-sm text-[#1C2B33] placeholder:text-[#9AAAB4] outline-none"
                />
              </div>
            </div>

            <div>
              <label for="inputPassword" class="block text-xs font-semibold text-[#5A6B75] mb-1.5">密碼</label>
              <div
                class="flex items-center gap-2.5 px-3.5 h-11 rounded-xl bg-[#F3F7F9] border border-[#E2ECEF] focus-within:bg-white focus-within:border-[#2A728D] focus-within:ring-2 focus-within:ring-[#2A728D]/15 transition-all"
              >
                <fa-icon icon="lock" class="text-sm text-[#8FA0AA]" />
                <input
                  id="inputPassword"
                  v-model="user.password"
                  type="password"
                  autocomplete="current-password"
                  placeholder="請輸入密碼"
                  required
                  class="w-full bg-transparent text-sm text-[#1C2B33] placeholder:text-[#9AAAB4] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              :disabled="isSubmitting"
              class="w-full h-11 rounded-xl bg-[#2A728D] hover:bg-[#215C73] active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2 shadow-[0_6px_18px_rgba(42,114,141,0.24)]"
            >
              <fa-icon v-if="isSubmitting" icon="spinner" class="animate-spin" />
              <span>{{ isSubmitting ? "驗證權限中..." : "登入後台" }}</span>
            </button>
          </form>

          <div class="relative my-6 flex items-center">
            <div class="flex-1 border-t border-[#E2ECEF]"></div>
            <span class="px-3 text-xs text-[#8FA0AA]">或使用第三方帳號</span>
            <div class="flex-1 border-t border-[#E2ECEF]"></div>
          </div>

          <button
            type="button"
            :disabled="isSubmitting"
            class="w-full h-11 rounded-xl bg-white hover:bg-[#F3F7F9] active:scale-[0.99] border border-[#D8E4E8] text-[#1C2B33] text-sm font-medium transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2.5"
            @click="loginWithGoogle"
          >
            <fa-icon :icon="['fab', 'google']" class="text-[#DB4437]" />
            <span>使用 Google 帳號登入</span>
          </button>

          <div class="mt-8 flex items-center justify-between text-xs text-[#8FA0AA]">
            <span>&copy; 2026 SuShop</span>
            <router-link to="/" class="text-[#2A728D] hover:underline font-medium">
              返回前台商店
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signOut, type User } from "firebase/auth";
import { auth } from "@/firebase";

defineOptions({ name: "AdminLoginPage" });

const route = useRoute();
const router = useRouter();

const user = ref({
  username: "",
  password: "",
});

const isSubmitting = ref(false);
const returnError = ref(route.query.error === "forbidden");
const returnErrorMessage = ref(route.query.error === "forbidden" ? "此帳號沒有管理員權限，請改用授權帳號登入。" : "");

const verifyAdminAndRedirect = async (firebaseUser: User) => {
  const tokenResult = await firebaseUser.getIdTokenResult(true);
  if (!tokenResult.claims.admin) {
    await signOut(auth);
    returnError.value = true;
    returnErrorMessage.value = "此帳號沒有管理員權限，請改用授權帳號登入。";
    return;
  }
  returnError.value = false;
  returnErrorMessage.value = "";
  router.push("/admin");
};

const formatAuthError = (error: any): string => {
  const code = error?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "電子信箱或密碼不正確，請重新確認。";
  }
  if (code === "auth/popup-closed-by-user") {
    return "已取消 Google 登入視窗。";
  }
  if (code === "auth/too-many-requests") {
    return "登入嘗試次數過多，請稍後再試。";
  }
  return error?.message || "登入失敗，請稍後再試。";
};

const login = async () => {
  isSubmitting.value = true;
  returnError.value = false;
  try {
    const credential = await signInWithEmailAndPassword(auth, user.value.username.trim(), user.value.password);
    await verifyAdminAndRedirect(credential.user);
  } catch (error: any) {
    returnError.value = true;
    returnErrorMessage.value = formatAuthError(error);
  } finally {
    isSubmitting.value = false;
  }
};

const loginWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  isSubmitting.value = true;
  returnError.value = false;
  try {
    const credential = await signInWithPopup(auth, provider);
    await verifyAdminAndRedirect(credential.user);
  } catch (error: any) {
    returnError.value = true;
    returnErrorMessage.value = formatAuthError(error);
  } finally {
    isSubmitting.value = false;
  }
};
</script>
