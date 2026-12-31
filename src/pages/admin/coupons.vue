<template>
  <div class="space-y-5">
    <SummaryBar
      primary-label="優惠券總覽"
      :primary-value="pagination.totalCount ?? coupons.length"
      primary-unit="張優惠券"
      :stats="primaryStats"
      action-label="新增優惠券"
      secondary-label="未啟用優惠券"
      :secondary-value="disabledCount"
      secondary-unit="張停用中"
      :secondary-hint="
        disabledCount > 0
          ? `本頁有 ${disabledCount} 張優惠券目前未啟用，可隨時點選編輯重新開放。`
          : '本頁所有優惠券皆處於啟用狀態。'
      "
      secondary-icon="ticket"
      @action="handleOpenModal()"
    />

    <div class="flex items-center justify-between gap-3">
      <h1 class="text-base font-bold text-[#1C2B33]">優惠券清單</h1>
      <Page :pagination="pagination" @change="handleGetCoupons" />
    </div>

    <Table :columns="columns" :data="tableData" :loading="isLoading" empty-text="目前沒有優惠券">
      <template #coupon="{ item }">
        <div class="text-left min-w-[160px]">
          <p class="font-semibold text-[#1C2B33]">{{ item.name }}</p>
          <p class="text-[11px] text-[#8FA0AA] font-mono truncate max-w-[180px]" :title="item.id">#{{ item.id }}</p>
        </div>
      </template>

      <template #code="{ item }">
        <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#F3F7F9] border border-[#E2ECEF] text-xs font-mono font-semibold text-[#2A728D]">
          {{ item.code }}
        </span>
      </template>

      <template #percent="{ item }">
        <span class="inline-flex items-center px-2.5 py-1 rounded-full bg-[#FCE0CF] text-[#B85A18] text-xs font-bold tabular-nums">
          {{ item.percent }}%
        </span>
      </template>

      <template #period="{ item }">
        <div class="text-xs text-[#5A6B75] tabular-nums space-y-0.5 text-left">
          <p>起：{{ item.startTime || "—" }}</p>
          <p>迄：{{ item.endTime || "—" }}</p>
        </div>
      </template>

      <template #isEnabled="{ item }">
        <span
          class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
          :class="item.isEnabled ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#F3F7F9] text-[#8FA0AA]'"
        >
          {{ item.isEnabled ? "啟用中" : "已停用" }}
        </span>
      </template>

      <template #function="{ item }">
        <div class="flex items-center justify-end gap-1.5">
          <button
            type="button"
            title="編輯優惠券"
            aria-label="編輯優惠券"
            class="w-8 h-8 rounded-xl bg-[#EDF5F7] hover:bg-[#2A728D] text-[#2A728D] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            @click="handleOpenModal(item as Coupon)"
          >
            <fa-icon class="text-xs" icon="pen-to-square" />
          </button>
          <button
            type="button"
            title="刪除優惠券"
            aria-label="刪除優惠券"
            class="w-8 h-8 rounded-xl bg-[#FDECEF] hover:bg-[#CF3E4B] text-[#CF3E4B] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            @click="handleConfirmDelete(item as Coupon)"
          >
            <fa-icon class="text-xs" icon="trash" />
          </button>
        </div>
      </template>
    </Table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";

import { getAdminCouponsApi, createAdminCouponApi, updateAdminCouponApi, deleteAdminCouponApi } from "@/request/coupon";

import type { ApiResponse, Pagination } from "@/types/api";
import type { Coupon, ApiCoupon } from "@/types/coupon";

import { useModal } from "@/composables/useModal";
import { useToast } from "@/composables/useToast";
import { useAdminStore } from "@/stores/admin";

import SummaryBar from "@/components/admin/summaryBar.vue";
import Page from "@/components/admin/pagination.vue";
import Table, { type TableColumn } from "@/components/admin/table.vue";
import CreateModal, { type FormField } from "@/components/admin/modal/create.vue";

defineOptions({ name: "AdminCouponsPage" });

const { setModal, closeModal } = useModal();
const toast = useToast();
const adminStore = useAdminStore();

const columns: TableColumn[] = [
  { name: "優惠券名稱", key: "coupon", custom: true },
  { name: "折扣代碼", key: "code", custom: true },
  { name: "折扣", key: "percent", custom: true, align: "center" },
  { name: "有效期間", key: "period", custom: true },
  { name: "狀態", key: "isEnabled", custom: true, align: "center" },
  { name: "操作", key: "function", custom: true, align: "right" },
];

const couponFields: FormField[] = [
  { key: "name", type: "text", label: "優惠券名稱", placeholder: "請輸入名稱", rules: "required" },
  { key: "code", type: "text", label: "優惠代碼", placeholder: "例如：SWEET2026", rules: "required" },
  { key: "percent", type: "number", label: "折扣百分比", placeholder: "例如：80（代表八折）", rules: "required" },
  { key: "startTime", type: "datetime", label: "開始時間", rules: "required" },
  { key: "endTime", type: "datetime", label: "結束時間", rules: "required" },
  { key: "isEnabled", type: "boolean", label: "是否啟用" },
];

const coupons = ref<Coupon[]>([]);
const pagination = ref<Partial<Pagination>>({});
const isLoading = ref(false);

const enabledCount = computed(() => coupons.value.filter((c) => c.isEnabled).length);
const disabledCount = computed(() => coupons.value.filter((c) => !c.isEnabled).length);
const primaryStats = computed(() => [{ label: "本頁啟用", value: `${enabledCount.value} / ${coupons.value.length}` }]);

const tableData = computed(() =>
  coupons.value.map((coupon) => ({
    ...coupon,
    startTime: formatDate(Number(coupon.startTime)),
    endTime: formatDate(Number(coupon.endTime)),
  })),
);

const formatDate = (timestamp: number) => {
  if (!timestamp) return "";
  const date = new Date(timestamp * 1000);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const seconds = date.getSeconds().toString().padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

const handleGetCoupons = async (page = 1) => {
  isLoading.value = true;
  try {
    const response: ApiResponse = await getAdminCouponsApi(page, adminStore.search);
    coupons.value = (response.data || []).map((item: ApiCoupon) => ({
      id: item.id,
      name: item.name,
      code: item.code,
      percent: item.percent,
      startTime: String(item.start_time || ""),
      endTime: String(item.end_time || ""),
      isEnabled: item.is_enabled,
    })) as Coupon[];
    pagination.value = (response.pagination as Pagination) || {};
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "載入優惠券清單失敗");
  } finally {
    isLoading.value = false;
  }
};

const handleDeleteCoupon = async (id: string) => {
  try {
    await deleteAdminCouponApi(id);
    toast.success("已刪除優惠券");
    await handleGetCoupons(pagination.value.currentPage || 1);
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "刪除優惠券失敗");
  }
};

const handleConfirmDelete = (coupon: Coupon) => {
  if (!window.confirm(`確定要刪除優惠券「${coupon.name}」嗎？`)) return;
  handleDeleteCoupon(coupon.id);
};

const handleOpenModal = (coupon?: Coupon) => {
  setModal({
    component: CreateModal,
    props: {
      title: coupon ? "編輯優惠券" : "新增優惠券",
      fields: couponFields,
      form: coupon ? JSON.parse(JSON.stringify(coupon)) : undefined,
      page: "coupon",
    },
    listeners: {
      submit: async (form: Coupon) => {
        const params: ApiCoupon = {
          id: form.id || "",
          name: form.name,
          code: form.code,
          percent: Number(form.percent),
          start_time: Math.floor(new Date(form.startTime).getTime() / 1000),
          end_time: Math.floor(new Date(form.endTime).getTime() / 1000),
          is_enabled: Boolean(form.isEnabled),
        };
        try {
          if (coupon) {
            await updateAdminCouponApi(form.id, params);
            toast.success("優惠券已更新");
          } else {
            await createAdminCouponApi(params);
            toast.success("已新增優惠券");
          }
          await handleGetCoupons(pagination.value.currentPage || 1);
          closeModal();
        } catch (error: any) {
          toast.error(error?.response?.data?.message || "儲存優惠券失敗");
        }
      },
      delete: async (id: string) => {
        await handleDeleteCoupon(id);
        closeModal();
      },
    },
  });
};

handleGetCoupons();

watch(
  () => adminStore.search,
  () => handleGetCoupons(1),
);
</script>
