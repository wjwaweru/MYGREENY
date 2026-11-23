export type PageView = 'home' | 'catalog' | 'account';

export interface Product {
  id: number;
  sku: string;
  name: string;
  category: string;
  unit_label: string;
  price_kes: number;
  stock_qty: number;
  reorder_level: number;
  farm_origin: string;
  harvest_window: string;
  short_description: string;
  rollover_note: string;
  image_url: string;
  created_at: string;
}

export interface UserProfile {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  neighborhood: string;
  role: string;
  loyalty_points: number;
  created_at: string;
}

export interface OrderItemSummary {
  quantity: number;
  unit_price_kes: number;
  product_name: string;
  unit_label: string;
}

export interface OrderRecord {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  delivery_area: string;
  payment_method: string;
  total_kes: number;
  status: string;
  created_at: string;
  items: OrderItemSummary[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderConfirmation {
  id: number;
  order_code: string;
  subtotal_kes: number;
  tax_kes: number;
  delivery_fee_kes: number;
  total_kes: number;
  payment_method: string;
  delivery_area: string;
  status: string;
  items: Array<{
    productId: number;
    name: string;
    unitLabel: string;
    quantity: number;
    unitPriceKes: number;
  }>;
}
