import { apiFetch } from "./api";
import { Order } from "@/types/order";

export async function getKitchenOrders(): Promise<Order[]> {
  return apiFetch<Order[]>("/api/kitchen/");
}

export async function markOrderReady(orderId: string): Promise<Order> {
  return apiFetch<Order>(`/api/orders/${orderId}/ready`, {
    method: "POST",
  });
}
