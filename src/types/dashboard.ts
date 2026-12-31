export interface MonthlyMetric {
  month: string;
  label: string;
  revenue: number;
  order_count: number;
}

export interface ProductHighlight {
  id: string;
  name: string;
  image_url?: string;
  category?: string;
  stock: number;
  price: number;
  sold?: number;
}

export interface RecentOrderSummary {
  id: string;
  name: string;
  total_price: number;
  item_count: number;
  is_paid: boolean;
  is_picked: boolean;
  is_enabled: boolean;
  payment_method?: string;
  created_at: string;
}

export interface DashboardSummary {
  total_revenue: number;
  paid_revenue: number;
  total_orders: number;
  active_orders: number;
  paid_orders: number;
  unpaid_orders: number;
  unpicked_orders: number;
  completed_orders: number;
  cancelled_orders: number;
  avg_order_value: number;
  total_products: number;
  enabled_products: number;
  out_of_stock_count: number;
  low_stock_count: number;
  monthly_revenue: MonthlyMetric[];
  low_stock_products: ProductHighlight[];
  top_products: ProductHighlight[];
  recent_orders: RecentOrderSummary[];
}
