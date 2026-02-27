"use client";

import { useEffect, useState } from "react";
import { Order } from "@/types/order";
import { getKitchenOrders, markOrderReady } from "@/services/kitchen";
import KitchenOrderCard from "@/components/KitchenOrderCard";

export default function KitchenPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingReadyId, setMarkingReadyId] = useState<string | null>(null);

  async function fetchOrders() {
    try {
      const data = await getKitchenOrders();
      setOrders(data);
    } catch {
      // silently retry on next poll
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function poll() {
      try {
        const data = await getKitchenOrders();
        if (active) setOrders(data);
      } catch {
        // silently retry on next poll
      } finally {
        if (active) setLoading(false);
      }
    }

    poll();
    const interval = setInterval(poll, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  async function handleMarkReady(orderId: string) {
    setMarkingReadyId(orderId);
    try {
      await markOrderReady(orderId);
      await fetchOrders();
    } catch {
      // ignore — will refresh on next poll
    } finally {
      setMarkingReadyId(null);
    }
  }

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
            <KitchenOrderCard
              key={order.id}
              order={order}
              onMarkReady={handleMarkReady}
              markingReady={markingReadyId === order.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
