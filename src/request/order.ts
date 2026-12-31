import request from "@/request/core";
import type { ApiResponse } from "@/types/api";
import type { ApiClientOrder, ApiOrder, CreateOrderRequest, MockPayRequest, UpdateOrderPayload } from "@/types/order";

// Admin 取得訂單列表（支援搜尋與狀態篩選）
export const getAdminOrdersApi = async (page: number, search: string, status = ""): Promise<ApiResponse<ApiOrder[]>> => {
  return await request.get<ApiOrder[]>("/admin/order", {
    meta: { admin: true },
    params: { page, search, ...(status ? { status } : {}) },
  });
};

// Admin 取得單筆訂單詳情（含完整解密聯絡資訊）
export const getAdminOrderDetailApi = async (id: string): Promise<ApiOrder> => {
  const response = await request.get<ApiOrder>(`/admin/order/${id}`, { meta: { admin: true } });
  return response.data;
};

// Admin 更新訂單狀態 (只有 is_picked, is_paid, is_enabled 可調整)
export const updateAdminOrderApi = async (id: string, order: UpdateOrderPayload): Promise<ApiResponse<ApiOrder>> => {
  return await request.put(`/admin/order/${id}`, order, { meta: { admin: true } });
};

// Client 精確查詢訂單 (需同時提供訂單編號與電子郵件)
export const lookupOrderApi = async (id: string, mail: string): Promise<ApiResponse<ApiClientOrder>> => {
  return await request.get<ApiClientOrder>("/order", { params: { id, mail } });
};

// Client 建立訂單
export const createOrderApi = async (order: CreateOrderRequest): Promise<ApiResponse<ApiClientOrder>> => {
  return await request.post("/order", order);
};

// Client Demo 模擬付款
export const mockPayOrderApi = async (id: string, payload: MockPayRequest): Promise<ApiResponse<ApiClientOrder>> => {
  return await request.post(`/order/${id}/pay`, payload);
};
