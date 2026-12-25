export interface OrderFile {
  id: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
}

export interface OrderItem {
  id: string;
  product_id?: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  specifications?: Record<string, string>;
}

export interface Order {
  id: string;
  order_code: string;
  payment_status: string;
  payment_method?: string;
  paid_at?: string;
  customer_name?: string;
  customer_email?: string;
  status: string;
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  notes?: string;
  created_at: string;
  items: OrderItem[];
  files: OrderFile[];
}

export interface OrderContextValue {
  orders: Order[];
  adminOrders: Order[];
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  loadOrders: () => Promise<Order[]>;
  getOrder: (id: string) => Promise<Order | null>;
  createOrder: (data: FormData) => Promise<Order | null>;
  loadAdminOrders: () => Promise<void>;
  updateOrderStatus: (id: string, status: string) => Promise<Order | null>;
}
