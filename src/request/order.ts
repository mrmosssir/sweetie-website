import request from "@/request/core";
import type { ApiResponse } from "@/types/api";
import type { ApiClientOrder, CreateOrderRequest, UpdateOrderPayload } from "@/types/order";

// Admin 取得訂單列表
export const getAdminOrdersApi = async (page: number, search: string): Promise<ApiResponse> => {
  return await request.get("/admin/order", { meta: { admin: true }, params: { page, search } });
};

// Admin 更新訂單狀態 (只有 is_picked, is_paid, is_enabled 可調整)
export const updateAdminOrderApi = async (id: string, order: UpdateOrderPayload): Promise<ApiResponse> => {
  return await request.put(`/admin/order/${id}`, order, { meta: { admin: true } });
};

// Client 精確查詢訂單 (需同時提供訂單編號與電子郵件)
export const lookupOrderApi = async (id: string, mail: string): Promise<ApiResponse<ApiClientOrder>> => {
  return await request.get<ApiClientOrder>("/order", { params: { id, mail } });
};

// Client 建立訂單
export const createOrderApi = async (order: CreateOrderRequest): Promise<ApiResponse> => {
  return await request.post("/order", order);
};
