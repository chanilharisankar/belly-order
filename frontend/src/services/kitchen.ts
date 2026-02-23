import { apiFetch } from "./api";
import { Order } from "@/types/order";

export async function getKitchenOrders(): Promise<Order[]> {
  return apiFetch<Order[]>("/api/kitchen/");
}
