export type ApiOrder = {
  id: string;
  name: string;
  mail: string;
  note: string;
  total_price: number;
  is_paid: boolean;
  is_picked: boolean;
  is_enabled: boolean;
  paid_at: string;
  picked_at: string;
  created_at?: string;
  disabled_at?: string;
  products: OrderProduct[];
};

export type ApiClientOrder = {
  id: string;
  note?: string;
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
  note: string;
  totalPrice: number | string;
  isPaid: boolean;
  isPicked: boolean;
  isEnabled: boolean;
  paidAt: string;
  pickedAt: string;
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
  note?: string;
  products: {
    product_id: string;
    count: number;
  }[];
};

export type UpdateOrderPayload = Partial<{
  is_enabled: boolean;
  is_paid: boolean;
  is_picked: boolean;
}>;
