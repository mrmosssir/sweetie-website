import request from "@/request/core";
import type { ApiResponse } from "@/types/api";
import type { ApiCoupon } from "@/types/coupon";

export interface CouponValidationResult {
  code: string;
  name: string;
  percent: number;
  discount_amount: number;
  final_subtotal: number;
}

// Client 驗證優惠券並試算折抵
export const validateCouponApi = async (code: string, subtotal: number): Promise<CouponValidationResult> => {
  const response = await request.post<any, ApiResponse<CouponValidationResult>>("/coupon/validate", { code, subtotal });
  return response.data;
};

// Admin 取得優惠券列表
export const getAdminCouponsApi = async (page: number, search: string): Promise<ApiResponse> => {
  return await request.get("/admin/coupon", { meta: { admin: true }, params: { page, search } });
};

// Admin 新增優惠券
export const createAdminCouponApi = async (coupon: ApiCoupon): Promise<ApiResponse> => {
  return await request.post("/admin/coupon", coupon, { meta: { admin: true } });
};

// Admin 編輯優惠券
export const updateAdminCouponApi = async (id: string, coupon: ApiCoupon): Promise<ApiResponse> => {
  return await request.put(`/admin/coupon/${id}`, coupon, { meta: { admin: true } });
};

// Admin 刪除優惠券
export const deleteAdminCouponApi = async (id: string): Promise<ApiResponse> => {
  return await request.delete(`/admin/coupon/${id}`, { meta: { admin: true } });
};
