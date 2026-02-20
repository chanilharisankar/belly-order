import { MenuItem } from "@/types/menu";

export default function MenuItemCard({ item }: { item: MenuItem }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex justify-between items-start">
        <h3 className="font-medium text-gray-900">{item.name}</h3>
        <span className="font-semibold text-gray-900">₹{item.price}</span>
      </div>
      <p className="mt-1 text-sm text-gray-500">{item.description}</p>
    </div>
  );
}
