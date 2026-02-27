export interface OrderItem {
  menu_item_id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  table_number: number;
  status: "active" | "ready" | "checked_out";
  items: OrderItem[];
  total: number;
  created_at: string;
  checked_out_at: string | null;
}

export interface TableStatus {
  table_number: number;
  status: "free" | "active" | "ready";
  order_id: string | null;
  item_count: number | null;
  total: number | null;
}