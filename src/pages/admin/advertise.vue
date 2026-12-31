<template>
  <div class="space-y-5">
    <SummaryBar
      primary-label="廣告橫幅總覽"
      :primary-value="pagination.totalCount ?? advertises.length"
      primary-unit="則廣告"
      :stats="primaryStats"
      action-label="新增廣告"
      secondary-label="未啟用廣告"
      :secondary-value="disabledCount"
      secondary-unit="則停用中"
      :secondary-hint="
        disabledCount > 0
          ? `本頁有 ${disabledCount} 則廣告目前停用，不會出現在前台首頁輪播。`
          : '本頁所有廣告皆已啟用並輪播中。'
      "
      secondary-icon="rectangle-ad"
      @action="handleOpenModal()"
    />

    <div class="flex items-center justify-between gap-3">
      <h1 class="text-base font-bold text-[#1C2B33]">廣告清單</h1>
      <Page :pagination="pagination" @change="handleGetAdvertise" />
    </div>

    <Table :columns="columns" :data="advertises" :loading="isLoading" empty-text="目前沒有廣告橫幅">
      <template #banner="{ item }">
        <div class="flex items-center gap-3.5 min-w-[220px]">
          <div class="w-28 h-12 rounded-xl overflow-hidden bg-[#F3F7F9] border border-[#E6EFF2] shrink-0 flex items-center justify-center">
            <lazy-image
              v-if="item.image"
              :path="item.image"
              :width="160"
              :height="72"
              class="w-full h-full object-cover"
              :alt="item.name"
            />
            <fa-icon v-else icon="image" class="text-[#B8C6CE]" />
          </div>
          <div class="min-w-0 text-left">
            <p class="font-semibold text-[#1C2B33] truncate max-w-[200px]">{{ item.name }}</p>
            <p class="text-[11px] text-[#8FA0AA] font-mono truncate max-w-[180px]" :title="item.id">#{{ item.id }}</p>
          </div>
        </div>
      </template>

      <template #link="{ item }">
        <span v-if="item.link" class="text-xs text-[#2A728D] font-mono break-all">{{ item.link }}</span>
        <span v-else class="text-xs text-[#9AAAB4]">未設定連結</span>
      </template>

      <template #isEnabled="{ item }">
        <span
          class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
          :class="item.isEnabled ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#F3F7F9] text-[#8FA0AA]'"
        >
          {{ item.isEnabled ? "輪播中" : "已停用" }}
        </span>
      </template>

      <template #function="{ item }">
        <div class="flex items-center justify-end gap-1.5">
          <button
            type="button"
            title="編輯廣告"
            aria-label="編輯廣告"
            class="w-8 h-8 rounded-xl bg-[#EDF5F7] hover:bg-[#2A728D] text-[#2A728D] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            @click="handleOpenModal(item as AdminAdvertise)"
          >
            <fa-icon class="text-xs" icon="pen-to-square" />
          </button>
          <button
            type="button"
            title="刪除廣告"
            aria-label="刪除廣告"
            class="w-8 h-8 rounded-xl bg-[#FDECEF] hover:bg-[#CF3E4B] text-[#CF3E4B] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            @click="handleConfirmDelete(item as AdminAdvertise)"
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

import { getAdminAdvertiseApi, createAdminAdvertiseApi, updateAdminAdvertiseApi, deleteAdminAdvertiseApi } from "@/request/advertise";

import type { Pagination } from "@/types/api";
import type { AdminAdvertise } from "@/types/advertise";

import { useModal } from "@/composables/useModal";
import { useToast } from "@/composables/useToast";
import { useAdminStore } from "@/stores/admin";

import SummaryBar from "@/components/admin/summaryBar.vue";
import Page from "@/components/admin/pagination.vue";
import Table, { type TableColumn } from "@/components/admin/table.vue";
import CreateModal, { type FormField } from "@/components/admin/modal/create.vue";
import LazyImage from "@/components/lazyImage.vue";

defineOptions({ name: "AdminAdvertisePage" });

const { setModal, closeModal } = useModal();
const toast = useToast();
const adminStore = useAdminStore();

const columns: TableColumn[] = [
  { name: "廣告資訊", key: "banner", custom: true },
  { name: "導向連結", key: "link", custom: true },
  { name: "狀態", key: "isEnabled", custom: true, align: "center" },
  { name: "操作", key: "function", custom: true, align: "right" },
];

const advertiseFields: FormField[] = [
  { key: "name", type: "text", label: "廣告名稱", placeholder: "請輸入名稱", rules: "required" },
  { key: "image", type: "file", label: "橫幅圖片", placeholder: "請選擇上傳圖片", rules: "required" },
  { key: "link", type: "text", label: "導向連結", placeholder: "例如：/shop 或 /product/..." },
  { key: "isEnabled", type: "boolean", label: "是否啟用" },
];

const advertises = ref<AdminAdvertise[]>([]);
const pagination = ref<Partial<Pagination>>({});
const isLoading = ref(false);

const enabledCount = computed(() => advertises.value.filter((a) => a.isEnabled).length);
const disabledCount = computed(() => advertises.value.filter((a) => !a.isEnabled).length);
const primaryStats = computed(() => [{ label: "本頁輪播中", value: `${enabledCount.value} / ${advertises.value.length}` }]);

const handleGetAdvertise = async (page = 1) => {
  isLoading.value = true;
  try {
    const response = await getAdminAdvertiseApi(page, adminStore.search);
    advertises.value = response.data || [];
    pagination.value = (response.pagination as Pagination) || {};
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "載入廣告清單失敗");
  } finally {
    isLoading.value = false;
  }
};

const handleDeleteAdvertise = async (id: string) => {
  try {
    await deleteAdminAdvertiseApi(id);
    toast.success("已刪除廣告");
    await handleGetAdvertise(pagination.value.currentPage || 1);
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "刪除廣告失敗");
  }
};

const handleConfirmDelete = (item: AdminAdvertise) => {
  if (!window.confirm(`確定要刪除廣告「${item.name}」嗎？`)) return;
  handleDeleteAdvertise(item.id);
};

const handleOpenModal = (item?: AdminAdvertise) => {
  setModal({
    component: CreateModal,
    props: {
      title: item ? "編輯廣告" : "新增廣告",
      fields: advertiseFields,
      form: item ? JSON.parse(JSON.stringify(item)) : undefined,
      page: "advertise",
    },
    listeners: {
      submit: async (form: AdminAdvertise) => {
        try {
          if (item) {
            await updateAdminAdvertiseApi(form.id, form);
            toast.success("廣告已更新");
          } else {
            await createAdminAdvertiseApi(form);
            toast.success("已新增廣告");
          }
          await handleGetAdvertise(pagination.value.currentPage || 1);
          closeModal();
        } catch (error: any) {
          toast.error(error?.response?.data?.message || "儲存廣告失敗");
        }
      },
      delete: async (id: string) => {
        await handleDeleteAdvertise(id);
        closeModal();
      },
    },
  });
};

handleGetAdvertise();

watch(
  () => adminStore.search,
  () => handleGetAdvertise(1),
);
</script>
