"use client";

import { Order, OrderItem } from "@/types/order";

interface Props {
  order: Order | null;
  pendingItems: { menu_item_id: string; name: string; price: number; quantity: number }[];
  onAddToOrder: () => void;
  saving: boolean;
}

export default function OrderSummary({ order, pendingItems, onAddToOrder, saving }: Props) {
  const existingItems: OrderItem[] = order?.items ?? [];
  const total = order
    ? order.total + pendingItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
    : pendingItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const hasPending = pendingItems.length > 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
      <h2 className="font-semibold text-gray-900 text-lg">Order Summary</h2>

      {existingItems.length === 0 && pendingItems.length === 0 ? (
        <p className="text-sm text-gray-400">No items yet. Select from the menu.</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {existingItems.map((item, i) => (
            <li key={`existing-${i}`} className="flex justify-between text-gray-700">
              <span>{item.name} × {item.quantity}</span>
              <span>₹{item.price * item.quantity}</span>
            </li>
          ))}
          {pendingItems.map((item, i) => (
            <li key={`pending-${i}`} className="flex justify-between text-gray-500 italic">
              <span>{item.name} × {item.quantity}</span>
              <span>₹{item.price * item.quantity}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-gray-100 pt-3 flex justify-between font-semibold text-gray-900">
        <span>Total</span>
        <span>₹{total.toFixed(2)}</span>
      </div>

      <button
        onClick={onAddToOrder}
        disabled={!hasPending || saving}
        className="w-full py-2 px-4 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {saving ? "Saving…" : "Add to Order"}
      </button>
    </div>
  );
}
