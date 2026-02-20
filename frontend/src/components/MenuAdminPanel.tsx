"use client";

import { useState } from "react";
import { MenuItem, MenuItemFormData } from "@/types/menu";
import { createMenuItem, updateMenuItem } from "@/services/menu";
import MenuItemRow from "./MenuItemRow";
import MenuItemForm from "./MenuItemForm";

type FormMode = { type: "add" } | { type: "edit"; item: MenuItem } | null;

export default function MenuAdminPanel({ items: initial }: { items: MenuItem[] }) {
  const [items, setItems] = useState<MenuItem[]>(initial);
  const [formMode, setFormMode] = useState<FormMode>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  async function handleSave(data: MenuItemFormData) {
    try {
      if (formMode?.type === "edit") {
        const updated = await updateMenuItem(formMode.item.id, data);
        setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
        setMessage({ text: "Item updated.", ok: true });
      } else {
        const created = await createMenuItem(data);
        setItems((prev) => [...prev, created]);
        setMessage({ text: "Item added.", ok: true });
      }
      setFormMode(null);
    } catch {
      setMessage({ text: "Failed to save. Please try again.", ok: false });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Menu Items</h2>
        {!formMode && (
          <button
            onClick={() => { setFormMode({ type: "add" }); setMessage(null); }}
            className="px-3 py-1.5 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-700"
          >
            + Add Item
          </button>
        )}
      </div>

      {message && (
        <p className={`text-sm font-medium ${message.ok ? "text-green-700" : "text-red-600"}`}>
          {message.text}
        </p>
      )}

      {formMode && (
        <MenuItemForm
          item={formMode.type === "edit" ? formMode.item : undefined}
          onSave={handleSave}
          onCancel={() => { setFormMode(null); setMessage(null); }}
        />
      )}

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Name</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Category</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Price</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600">Status</th>
              <th className="py-3 px-4 text-left font-medium text-gray-600"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <MenuItemRow
                key={item.id}
                item={item}
                onEdit={(item) => { setFormMode({ type: "edit", item }); setMessage(null); }}
              />
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-400 text-sm">
                  No menu items yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
