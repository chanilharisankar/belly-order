"use client";

import { useState } from "react";
import { MenuItem, MenuCategory } from "@/types/menu";
import MenuItemCard from "./MenuItemCard";

const CATEGORIES: MenuCategory[] = [
  "momos",
  "noodles",
  "rice",
  "appetisers",
  "pasta",
  "soups",
  "drinks",
  "continentals",
];

export default function MenuPanel({ items }: { items: MenuItem[] }) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>(CATEGORIES[0]);

  const filtered = items.filter((item) => item.category === activeCategory);

  return (
    <div>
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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
