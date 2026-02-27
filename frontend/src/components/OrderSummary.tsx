"use client";

import { Order, OrderItem } from "@/types/order";

interface Props {
  order: Order | null;
  pendingItems: { menu_item_id: string; name: string; price: number; quantity: number }[];
  onAddToOrder: () => void;
  saving: boolean;
  onPendingIncrement?: (menuItemId: string) => void;
  onPendingDecrement?: (menuItemId: string) => void;
  onItemIncrement?: (menuItemId: string) => void;
  onItemDecrement?: (menuItemId: string) => void;
  onCheckout?: () => void;
  checkingOut?: boolean;
}

export default function OrderSummary({
  order,
  pendingItems,
  onAddToOrder,
  saving,
  onPendingIncrement,
  onPendingDecrement,
  onItemIncrement,
  onItemDecrement,
  onCheckout,
  checkingOut,
}: Props) {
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
            <li key={`existing-${i}`} className="flex justify-between items-center text-gray-700">
              <span className="flex items-center gap-2">
                <span>{item.name}</span>
                <span className="inline-flex items-center gap-1">
                  <button
                    onClick={() => onItemDecrement?.(item.menu_item_id)}
                    disabled={saving}
                    aria-label={`Decrease ${item.name} quantity`}
                    className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="w-5 text-center">{item.quantity}</span>
                  <button
                    onClick={() => onItemIncrement?.(item.menu_item_id)}
                    disabled={saving}
                    aria-label={`Increase ${item.name} quantity`}
                    className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold disabled:opacity-40"
                  >
                    +
                  </button>
                </span>
              </span>
              <span>₹{item.price * item.quantity}</span>
            </li>
          ))}
          {pendingItems.map((item, i) => (
            <li key={`pending-${i}`} className="flex justify-between items-center text-gray-500 italic">
              <span className="flex items-center gap-2">
                <span>{item.name}</span>
                <span className="inline-flex items-center gap-1">
                  <button
                    onClick={() => onPendingDecrement?.(item.menu_item_id)}
                    aria-label={`Decrease pending ${item.name} quantity`}
                    className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold not-italic"
                  >
                    -
                  </button>
                  <span className="w-5 text-center not-italic">{item.quantity}</span>
                  <button
                    onClick={() => onPendingIncrement?.(item.menu_item_id)}
                    aria-label={`Increase pending ${item.name} quantity`}
                    className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold not-italic"
                  >
                    +
                  </button>
                </span>
              </span>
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

      {onCheckout && order && pendingItems.length === 0 && (
        <button
          onClick={onCheckout}
          disabled={checkingOut}
          className="w-full py-2 px-4 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {checkingOut ? "Checking out…" : "Checkout"}
        </button>
      )}
    </div>
  );
}
