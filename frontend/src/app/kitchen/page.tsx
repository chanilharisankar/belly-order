"use client";

import { useEffect, useState } from "react";
import { Order } from "@/types/order";
import { getKitchenOrders } from "@/services/kitchen";
import KitchenOrderCard from "@/components/KitchenOrderCard";

export default function KitchenPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchOrders() {
      try {
        const data = await getKitchenOrders();
        if (active) setOrders(data);
      } catch {
        // silently retry on next poll
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Kitchen</h1>
        <p className="mt-4 text-gray-500">Loading orders...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Kitchen</h1>
      {orders.length === 0 ? (
        <p className="mt-4 text-gray-500">No active orders.</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <KitchenOrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
