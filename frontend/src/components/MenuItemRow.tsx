import { MenuItem } from "@/types/menu";

interface Props {
  item: MenuItem;
  onEdit: (item: MenuItem) => void;
}

export default function MenuItemRow({ item, onEdit }: Props) {
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-3 px-4 font-medium text-gray-900">{item.name}</td>
      <td className="py-3 px-4 capitalize text-gray-600">{item.category}</td>
      <td className="py-3 px-4 text-gray-900">₹{item.price}</td>
      <td className="py-3 px-4">
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
            item.available
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {item.available ? "Available" : "Unavailable"}
        </span>
      </td>
      <td className="py-3 px-4">
        <button
          onClick={() => onEdit(item)}
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          Edit
        </button>
      </td>
    </tr>
  );
}
