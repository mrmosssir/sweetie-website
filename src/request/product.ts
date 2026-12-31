import request from "@/request/core";
import type { ApiResponse, Pagination } from "@/types/api";
import type { ApiProduct, ApiProductSimple, Product, ProductSimple } from "@/types/product";

// Admin 取得商品列表
export const getAdminProductsApi = async (page: number, search: string): Promise<ApiResponse> => {
  return await request.get("/admin/product", { meta: { admin: true }, params: { page, search } });
};

// Admin 新增商品
export const createAdminProductApi = async (product: ApiProduct): Promise<ApiResponse> => {
  return await request.post("/admin/product", product, { meta: { admin: true } });
};

// Admin 編輯商品
export const updateAdminProductApi = async (id: string, product: ApiProduct): Promise<ApiResponse> => {
  return await request.put(`/admin/product/${id}`, product, { meta: { admin: true } });
};

// Admin 刪除商品
export const deleteAdminProductApi = async (id: string): Promise<ApiResponse> => {
  return await request.delete(`/admin/product/${id}`, { meta: { admin: true } });
};

const mapProductSimple = (item: ApiProductSimple): ProductSimple => ({
  id: item.id,
  name: item.name,
  price: Number(item.price),
  originPrice: Number(item.origin_price),
  image: item.image_url,
  rating: Number(item.rating),
  stock: Number(item.stock ?? 0),
});

const mapProduct = (item: ApiProduct): Product => ({
  id: item.id,
  name: item.name,
  category: item.category,
  categoryId: item.category_id,
  originPrice: Number(item.origin_price),
  price: Number(item.price),
  unit: item.unit,
  description: item.description,
  content: item.content,
  isEnabled: item.is_enabled,
  image: item.image_url,
  rating: Number(item.rating),
  isHot: item.is_hot,
  isNew: item.is_new,
  stock: Number(item.stock ?? 0),
});

// Client 取得商品列表（支援分頁、搜尋、分類篩選與排序）
export const getProductsApi = async (
  page = 1,
  search = "",
  pageSize = 12,
  category = "",
  sort = "",
): Promise<{ data: ProductSimple[]; pagination?: Pagination }> => {
  const response = await request.get<ApiProductSimple[]>("/products", {
    params: {
      page,
      pageSize,
      ...(search ? { search } : {}),
      ...(category ? { category } : {}),
      ...(sort ? { sort } : {}),
    },
  });
  return {
    data: (response.data || []).map(mapProductSimple),
    pagination: response.pagination,
  };
};

// Client 取得新商列表
export const getNewProductsApi = async (): Promise<ProductSimple[]> => {
  const response = await request.get<ApiProductSimple[]>("/products/new");
  return (response.data || []).map(mapProductSimple);
};

// Client 取得熱門商品列表
export const getHotProductsApi = async (): Promise<ProductSimple[]> => {
  const response = await request.get<ApiProductSimple[]>("/products/hot");
  return (response.data || []).map(mapProductSimple);
};

// Client 透過 ids 取得多個商品
export const getProductsIdsApi = async (ids: string[]): Promise<Product[]> => {
  const response = await request.post("/products/ids", { ids });
  return (response.data || []).map(mapProduct);
};

// Client 取得單一商品詳情
export const getProductDetail = async (id: string): Promise<Product> => {
  const response = await request.get(`/product/${id}`);
  return mapProduct(response.data as ApiProduct);
};
