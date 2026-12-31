export type DeliveryMethod = "pickup" | "delivery";
export type PaymentMethod = "mock_card" | "mock_linepay" | "cod";

export type ApiOrder = {
  id: string;
  name: string;
  mail: string;
  phone?: string;
  delivery_method?: DeliveryMethod | string;
  address?: string;
  payment_method?: PaymentMethod | string;
  note?: string;
  coupon_code?: string;
  subtotal?: number;
  discount_amount?: number;
  shipping_fee?: number;
  total_price: number;
  is_paid: boolean;
  is_picked: boolean;
  is_enabled: boolean;
  paid_at?: string;
  picked_at?: string;
  created_at?: string;
  disabled_at?: string;
  products: OrderProduct[];
};

export type ApiClientOrder = {
  id: string;
  delivery_method?: DeliveryMethod | string;
  payment_method?: PaymentMethod | string;
  masked_phone?: string;
  masked_address?: string;
  note?: string;
  coupon_code?: string;
  subtotal?: number;
  discount_amount?: number;
  shipping_fee?: number;
  total_price: number;
  is_paid: boolean;
  is_picked: boolean;
  is_enabled: boolean;
  paid_at?: string;
  picked_at?: string;
  created_at: string;
  products: OrderProduct[];
};

export type Order = {
  id: string;
  name: string;
  mail: string;
  phone: string;
  deliveryMethod: string;
  address: string;
  paymentMethod: string;
  note: string;
  couponCode: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalPrice: number;
  isPaid: boolean;
  isPicked: boolean;
  isEnabled: boolean;
  paidAt: string;
  pickedAt: string;
  createdAt: string;
  disabledAt: string;
  products: OrderProduct[];
};

export type OrderProduct = {
  product_id?: string;
  name: string;
  count: number;
  price: number;
};

export type CreateOrderRequest = {
  name: string;
  mail: string;
  phone: string;
  delivery_method: DeliveryMethod;
  address?: string;
  payment_method: PaymentMethod;
  coupon_code?: string;
  note?: string;
  products: {
    product_id: string;
    count: number;
  }[];
};

export type MockPayRequest = {
  mail: string;
  payment_method: "mock_card" | "mock_linepay";
};

export type UpdateOrderPayload = Partial<{
  is_enabled: boolean;
  is_paid: boolean;
  is_picked: boolean;
}>;
