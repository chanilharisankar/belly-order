"use client";

import { useState } from "react";
import { MenuItem, MenuCategory } from "@/types/menu";
import { Order } from "@/types/order";
import { createOrder, addItems, OrderItemRequest } from "@/services/orders";
import MenuItemCard from "./MenuItemCard";
import OrderSummary from "./OrderSummary";

const CATEGORIES: MenuCategory[] = [
  "momos", "noodles", "rice", "appetisers",
  "pasta", "soups", "drinks", "continentals",
];

interface PendingItem {
  menu_item_id: string;
  name: string;
  price: number;
  quantity: number;
}

interface Props {
  tableNum: number;
  menuItems: MenuItem[];
  initialOrder: Order | null;
}

export default function TableOrderView({ tableNum, menuItems, initialOrder }: Props) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>(CATEGORIES[0]);
  const [order, setOrder] = useState<Order | null>(initialOrder);
  const [pending, setPending] = useState<PendingItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = menuItems.filter((item) => item.category === activeCategory);

  function addPending(item: MenuItem) {
    setPending((prev) => {
      const existing = prev.find((p) => p.menu_item_id === item.id);
      if (existing) {
        return prev.map((p) =>
          p.menu_item_id === item.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { menu_item_id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  }

  async function handleAddToOrder() {
    if (pending.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const requests: OrderItemRequest[] = pending.map((p) => ({
        menu_item_id: p.menu_item_id,
        quantity: p.quantity,
      }));
      const updated = order
        ? await addItems(order.id, requests)
        : await createOrder(tableNum, requests);
      setOrder(updated);
      setPending([]);
    } catch {
      setError("Failed to save order. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Menu panel */}
      <div className="flex-1">
        <div className="flex gap-2 flex-wrap mb-4" role="tablist">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
                activeCategory === cat
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-gray-400 text-sm">No items in this category.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((item) => (
              <button
                key={item.id}
                onClick={() => addPending(item)}
                className="text-left w-full hover:ring-2 hover:ring-gray-300 rounded-lg transition-shadow"
              >
                <MenuItemCard item={item} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Order summary */}
      <div className="w-full lg:w-80 shrink-0">
        {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
        <OrderSummary
          order={order}
          pendingItems={pending}
          onAddToOrder={handleAddToOrder}
          saving={saving}
        />
      </div>
    </div>
  );
}
