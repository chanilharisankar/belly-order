import { Order, TableStatus } from "@/types/order";
import { apiFetch } from "./api";

export interface OrderItemRequest {
  menu_item_id: string;
  quantity: number;
}

export async function getTables(): Promise<TableStatus[]> {
  return apiFetch<TableStatus[]>("/api/tables");
}

export async function getTableOrder(tableNum: number): Promise<Order> {
  return apiFetch<Order>(`/api/tables/${tableNum}/order`);
}

export async function createOrder(tableNum: number, items: OrderItemRequest[]): Promise<Order> {
  return apiFetch<Order>(`/api/orders/tables/${tableNum}/order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
}

export async function addItems(orderId: string, items: OrderItemRequest[]): Promise<Order> {
  return apiFetch<Order>(`/api/orders/${orderId}/items`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
}

export async function checkoutOrder(orderId: string): Promise<Order> {
  return apiFetch<Order>(`/api/orders/${orderId}/checkout`, {
    method: "POST",
  });
}

export async function updateItemQuantity(
  orderId: string,
  menuItemId: string,
  quantity: number
): Promise<Order | null> {
  const base = typeof window === "undefined" ? (process.env.BACKEND_URL ?? "http://backend:8000") : "";
  const res = await fetch(`${base}/api/orders/${orderId}/items/${menuItemId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity }),
  });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`);
  return res.json() as Promise<Order>;
}