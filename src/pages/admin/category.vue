<template>
  <div class="space-y-5">
    <SummaryBar
      primary-label="商品類別總覽"
      :primary-value="pagination.totalCount ?? categories.length"
      primary-unit="個類別"
      :stats="primaryStats"
      action-label="新增類別"
      secondary-label="未啟用類別"
      :secondary-value="disabledCount"
      secondary-unit="個停用中"
      :secondary-hint="
        disabledCount > 0
          ? `本頁有 ${disabledCount} 個類別目前停用中，不會顯示於前台首頁分類列。`
          : '本頁所有類別皆已啟用並正常顯示於前台。'
      "
      secondary-icon="tag"
      @action="handleOpenModal()"
    />

    <div class="flex items-center justify-between gap-3">
      <h1 class="text-base font-bold text-[#1C2B33]">類別清單</h1>
      <Page :pagination="pagination" @change="handleGetCategory" />
    </div>

    <Table :columns="columns" :data="categories" :loading="isLoading" empty-text="目前沒有商品類別">
      <template #category="{ item }">
        <div class="flex items-center gap-3 min-w-[180px]">
          <div class="w-11 h-11 rounded-full overflow-hidden bg-[#F3F7F9] border border-[#E6EFF2] shrink-0 flex items-center justify-center">
            <lazy-image
              v-if="item.image"
              :path="item.image"
              :width="88"
              :height="88"
              class="w-full h-full object-cover"
              :alt="item.name"
            />
            <fa-icon v-else icon="image" class="text-[#B8C6CE]" />
          </div>
          <div class="min-w-0 text-left">
            <p class="font-semibold text-[#1C2B33] truncate">{{ item.name }}</p>
            <p class="text-[11px] text-[#8FA0AA] font-mono truncate max-w-[180px]" :title="item.id">#{{ item.id }}</p>
          </div>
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
            title="編輯類別"
            aria-label="編輯類別"
            class="w-8 h-8 rounded-xl bg-[#EDF5F7] hover:bg-[#2A728D] text-[#2A728D] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            @click="handleOpenModal(item as AdminCategory)"
          >
            <fa-icon class="text-xs" icon="pen-to-square" />
          </button>
          <button
            type="button"
            title="刪除類別"
            aria-label="刪除類別"
            class="w-8 h-8 rounded-xl bg-[#FDECEF] hover:bg-[#CF3E4B] text-[#CF3E4B] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            @click="handleConfirmDelete(item as AdminCategory)"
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

import { getAdminCategoryApi, createAdminCategoryApi, updateAdminCategoryApi, deleteAdminCategoryApi } from "@/request/category";

import type { Pagination } from "@/types/api";
import type { AdminCategory } from "@/types/category";

import { useModal } from "@/composables/useModal";
import { useToast } from "@/composables/useToast";
import { useAdminStore } from "@/stores/admin";

import SummaryBar from "@/components/admin/summaryBar.vue";
import Page from "@/components/admin/pagination.vue";
import Table, { type TableColumn } from "@/components/admin/table.vue";
import CreateModal, { type FormField } from "@/components/admin/modal/create.vue";
import LazyImage from "@/components/lazyImage.vue";

defineOptions({ name: "AdminCategoryPage" });

const { setModal, closeModal } = useModal();
const toast = useToast();
const adminStore = useAdminStore();

const columns: TableColumn[] = [
  { name: "類別資訊", key: "category", custom: true },
  { name: "狀態", key: "isEnabled", custom: true, align: "center" },
  { name: "操作", key: "function", custom: true, align: "right" },
];

const categoryFields: FormField[] = [
  { key: "name", type: "text", label: "類別名稱", placeholder: "請輸入名稱", rules: "required" },
  { key: "image", type: "file", label: "類別圖片", placeholder: "請選擇上傳圖片", rules: "required" },
  { key: "isEnabled", type: "boolean", label: "是否啟用" },
];

const categories = ref<AdminCategory[]>([]);
const pagination = ref<Partial<Pagination>>({});
const isLoading = ref(false);

const enabledCount = computed(() => categories.value.filter((c) => c.isEnabled).length);
const disabledCount = computed(() => categories.value.filter((c) => !c.isEnabled).length);
const primaryStats = computed(() => [{ label: "本頁啟用", value: `${enabledCount.value} / ${categories.value.length}` }]);

const handleGetCategory = async (page = 1) => {
  isLoading.value = true;
  try {
    const response = await getAdminCategoryApi(page, adminStore.search);
    categories.value = response.data || [];
    pagination.value = (response.pagination as Pagination) || {};
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "載入類別清單失敗");
  } finally {
    isLoading.value = false;
  }
};

const handleDeleteCategory = async (id: string) => {
  try {
    await deleteAdminCategoryApi(id);
    toast.success("已刪除商品類別");
    await handleGetCategory(pagination.value.currentPage || 1);
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "刪除類別失敗");
  }
};

const handleConfirmDelete = (item: AdminCategory) => {
  if (!window.confirm(`確定要刪除類別「${item.name}」嗎？`)) return;
  handleDeleteCategory(item.id);
};

const handleOpenModal = (item?: AdminCategory) => {
  setModal({
    component: CreateModal,
    props: {
      title: item ? "編輯商品類別" : "新增商品類別",
      fields: categoryFields,
      form: item ? JSON.parse(JSON.stringify(item)) : undefined,
      page: "category",
    },
    listeners: {
      submit: async (form: AdminCategory) => {
        try {
          if (item) {
            await updateAdminCategoryApi(form.id, form);
            toast.success("類別已更新");
          } else {
            await createAdminCategoryApi(form);
            toast.success("已新增商品類別");
          }
          await handleGetCategory(pagination.value.currentPage || 1);
          closeModal();
        } catch (error: any) {
          toast.error(error?.response?.data?.message || "儲存類別失敗");
        }
      },
      delete: async (id: string) => {
        await handleDeleteCategory(id);
        closeModal();
      },
    },
  });
};

handleGetCategory();

watch(
  () => adminStore.search,
  () => handleGetCategory(1),
);
</script>
