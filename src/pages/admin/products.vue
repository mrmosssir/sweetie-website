<template>
  <div class="space-y-5">
    <SummaryBar
      primary-label="商品總覽"
      :primary-value="pagination.totalCount ?? products.length"
      primary-unit="項商品"
      :stats="primaryStats"
      action-label="新增商品"
      secondary-label="庫存注意"
      :secondary-value="outOfStockCount"
      secondary-unit="項已售完"
      :secondary-hint="
        outOfStockCount > 0
          ? `本頁有 ${outOfStockCount} 項商品庫存為 0，前台將顯示「目前無庫存」並停用購買。`
          : '本頁所有商品目前皆有庫存，狀態良好。'
      "
      secondary-icon="cookie-bite"
      @action="handleOpenModal()"
    />

    <div class="flex items-center justify-between gap-3">
      <h1 class="text-base font-bold text-[#1C2B33]">商品清單</h1>
      <Page :pagination="pagination" @change="handleGetProducts" />
    </div>

    <Table :columns="columns" :data="products" :loading="isLoading" empty-text="目前沒有符合的商品">
      <template #product="{ item }">
        <div class="flex items-center gap-3 min-w-[200px]">
          <div class="w-12 h-12 rounded-xl overflow-hidden bg-[#F3F7F9] border border-[#E6EFF2] shrink-0 flex items-center justify-center">
            <lazy-image
              v-if="item.imageUrl"
              :path="item.imageUrl"
              :width="96"
              :height="96"
              class="w-full h-full object-cover"
              :alt="item.name"
            />
            <fa-icon v-else icon="image" class="text-[#B8C6CE]" />
          </div>
          <div class="min-w-0 text-left">
            <p class="font-semibold text-[#1C2B33] truncate max-w-[220px]">{{ item.name }}</p>
            <p class="text-[11px] text-[#8FA0AA] font-mono truncate max-w-[180px]" :title="item.id">#{{ item.id }}</p>
          </div>
        </div>
      </template>

      <template #category="{ item }">
        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#F3F7F9] text-[#4B6E7E]">
          {{ item.category || "未分類" }}
        </span>
      </template>

      <template #pricing="{ item }">
        <div class="tabular-nums text-right">
          <p class="font-semibold text-[#1C2B33]">{{ formatPrice(item.price) }}</p>
          <p v-if="Number(item.originPrice) > Number(item.price)" class="text-[11px] text-[#94A3AD] line-through">
            {{ formatPrice(item.originPrice) }}
          </p>
        </div>
      </template>

      <template #stock="{ item }">
        <span
          class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums"
          :class="
            Number(item.stock) <= 0
              ? 'bg-[#FDECEF] text-[#CF3E4B]'
              : Number(item.stock) <= 5
                ? 'bg-[#FEF0E3] text-[#C96A1B]'
                : 'bg-[#E6F7F1] text-[#1A8F6B]'
          "
        >
          {{ Number(item.stock) <= 0 ? "無庫存" : `${item.stock} 件` }}
        </span>
      </template>

      <template #tags="{ item }">
        <div class="flex flex-wrap items-center gap-1.5 justify-end md:justify-start">
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
            :class="item.isEnabled ? 'bg-[#E6F7F1] text-[#1A8F6B]' : 'bg-[#F3F7F9] text-[#8FA0AA]'"
          >
            {{ item.isEnabled ? "上架中" : "已下架" }}
          </span>
          <span v-if="item.isHot" class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCE0CF] text-[#B85A18]">
            熱門
          </span>
          <span v-if="item.isNew" class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E4F2F6] text-[#2A728D]">
            新品
          </span>
        </div>
      </template>

      <template #function="{ item }">
        <div class="flex items-center justify-end gap-1.5">
          <button
            type="button"
            title="編輯商品"
            aria-label="編輯商品"
            class="w-8 h-8 rounded-xl bg-[#EDF5F7] hover:bg-[#2A728D] text-[#2A728D] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            @click="handleOpenModal(item as AdminProduct)"
          >
            <fa-icon class="text-xs" icon="pen-to-square" />
          </button>
          <button
            type="button"
            title="刪除商品"
            aria-label="刪除商品"
            class="w-8 h-8 rounded-xl bg-[#FDECEF] hover:bg-[#CF3E4B] text-[#CF3E4B] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            @click="handleConfirmDelete(item as AdminProduct)"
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

import { getAdminProductsApi, createAdminProductApi, updateAdminProductApi, deleteAdminProductApi } from "@/request/product";
import { getAdminCategoryApi } from "@/request/category";

import type { ApiResponse, Pagination } from "@/types/api";
import type { AdminCategory } from "@/types/category";
import type { AdminProduct, ApiProduct } from "@/types/product";

import { useModal } from "@/composables/useModal";
import { useToast } from "@/composables/useToast";
import { useAdminStore } from "@/stores/admin";
import { formatPrice } from "@/utils/format";

import SummaryBar from "@/components/admin/summaryBar.vue";
import Page from "@/components/admin/pagination.vue";
import Table, { type TableColumn } from "@/components/admin/table.vue";
import CreateModal, { type FormField } from "@/components/admin/modal/create.vue";
import LazyImage from "@/components/lazyImage.vue";

defineOptions({ name: "AdminProductsPage" });

const { setModal, closeModal } = useModal();
const toast = useToast();
const adminStore = useAdminStore();

const columns: TableColumn[] = [
  { name: "商品資訊", key: "product", custom: true },
  { name: "類別", key: "category", custom: true },
  { name: "售價", key: "pricing", custom: true, align: "right" },
  { name: "庫存", key: "stock", custom: true, align: "center" },
  { name: "狀態標籤", key: "tags", custom: true },
  { name: "操作", key: "function", custom: true, align: "right" },
];

const categories = ref<AdminCategory[]>([]);
const products = ref<AdminProduct[]>([]);
const pagination = ref<Partial<Pagination>>({});
const isLoading = ref(false);

const productFields = computed<FormField[]>(() => {
  const categoryOptions = categories.value.map((c) => ({ label: c.name, value: c.id }));
  return [
    { key: "name", type: "text", label: "商品名稱", placeholder: "請輸入商品名稱", rules: "required" },
    categoryOptions.length > 0
      ? {
          key: "categoryId",
          type: "select",
          label: "商品類別",
          placeholder: "請選擇商品類別",
          options: categoryOptions,
          rules: "required",
        }
      : { key: "category", type: "text", label: "商品類別", placeholder: "請輸入商品類別", rules: "required" },
    { key: "originPrice", type: "number", label: "原價", placeholder: "請輸入原價" },
    { key: "price", type: "number", label: "售價", placeholder: "請輸入售價", rules: "required" },
    { key: "unit", type: "text", label: "單位", placeholder: "例如：顆、盒、份", rules: "required" },
    { key: "stock", type: "number", label: "庫存數量", placeholder: "請輸入庫存數量" },
    { key: "imageUrl", type: "file", label: "產品圖片", placeholder: "點擊上傳產品圖片", rules: "required", fullWidth: true },
    { key: "description", type: "text", label: "產品簡述", placeholder: "請輸入產品簡述", fullWidth: true },
    { key: "content", type: "text", label: "詳細內容", placeholder: "請輸入詳細內容", fullWidth: true },
    { key: "isEnabled", type: "boolean", label: "上架啟用", fullWidth: true },
    { key: "isHot", type: "boolean", label: "熱門商品（上限 20）" },
    { key: "isNew", type: "boolean", label: "新品上市（上限 20）" },
  ];
});

const enabledCount = computed(() => products.value.filter((p) => p.isEnabled).length);
const hotOrNewCount = computed(() => products.value.filter((p) => p.isHot || p.isNew).length);
const outOfStockCount = computed(() => products.value.filter((p) => Number(p.stock) <= 0).length);

const primaryStats = computed(() => [
  { label: "本頁上架", value: `${enabledCount.value} / ${products.value.length}` },
  { label: "熱門 / 新品", value: hotOrNewCount.value },
]);

const handleLoadCategories = async () => {
  try {
    const res = await getAdminCategoryApi(1, "", 100);
    categories.value = res.data || [];
  } catch {
    categories.value = [];
  }
};

const handleGetProducts = async (page = 1) => {
  isLoading.value = true;
  try {
    const response: ApiResponse = await getAdminProductsApi(page, adminStore.search);
    products.value = (response.data || []).map((item: ApiProduct) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      categoryId: item.category_id,
      originPrice: Number(item.origin_price || 0),
      price: Number(item.price || 0),
      unit: item.unit,
      description: item.description,
      content: item.content,
      isEnabled: item.is_enabled,
      imageUrl: item.image_url,
      rating: Number(item.rating || 0),
      isHot: item.is_hot,
      isNew: item.is_new,
      stock: Number(item.stock ?? 0),
    })) as AdminProduct[];
    pagination.value = (response.pagination as Pagination) || {};
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "載入商品清單失敗");
  } finally {
    isLoading.value = false;
  }
};

const handleDeleteProduct = async (id: string) => {
  try {
    await deleteAdminProductApi(id);
    toast.success("已刪除商品");
    await handleGetProducts(pagination.value.currentPage || 1);
  } catch (error: any) {
    toast.error(error?.response?.data?.message || "刪除商品失敗");
  }
};

const handleConfirmDelete = (product: AdminProduct) => {
  if (!window.confirm(`確定要刪除商品「${product.name}」嗎？`)) return;
  handleDeleteProduct(product.id);
};

const handleOpenModal = (product?: AdminProduct) => {
  const initialForm = product ? JSON.parse(JSON.stringify(product)) : undefined;
  // Backfill categoryId from matching category name for legacy products
  if (initialForm && !initialForm.categoryId && initialForm.category) {
    const matched = categories.value.find((c) => c.name === initialForm.category);
    if (matched) initialForm.categoryId = matched.id;
  }

  setModal({
    component: CreateModal,
    props: {
      title: product ? "編輯商品" : "新增商品",
      fields: productFields.value,
      form: initialForm,
      page: "product",
      columns: 2,
    },
    listeners: {
      submit: async (form: AdminProduct) => {
        const selectedCategory = categories.value.find((c) => c.id === form.categoryId);
        const params: ApiProduct = {
          id: form.id || "",
          name: form.name,
          image_url: form.imageUrl || "",
          category_id: selectedCategory?.id || form.categoryId || "",
          category: selectedCategory?.name || form.category || "",
          origin_price: Number(form.originPrice || 0),
          price: Number(form.price || 0),
          unit: form.unit,
          description: form.description || "",
          content: form.content || "",
          is_enabled: Boolean(form.isEnabled),
          rating: Number(form.rating || 0),
          is_hot: Boolean(form.isHot),
          is_new: Boolean(form.isNew),
          stock: Number(form.stock || 0),
        };
        try {
          if (product) {
            await updateAdminProductApi(form.id, params);
            toast.success("商品已更新");
          } else {
            await createAdminProductApi(params);
            toast.success("已新增商品");
          }
          await handleGetProducts(pagination.value.currentPage || 1);
          closeModal();
        } catch (error: any) {
          toast.error(error?.response?.data?.message || "儲存商品失敗");
        }
      },
      delete: async (id: string) => {
        await handleDeleteProduct(id);
        closeModal();
      },
    },
  });
};

handleLoadCategories();
handleGetProducts();

watch(
  () => adminStore.search,
  () => handleGetProducts(1),
);
</script>
