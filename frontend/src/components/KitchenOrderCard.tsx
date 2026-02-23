import { Order } from "@/types/order";

interface Props {
  order: Order;
}

function getElapsedTime(createdAt: string): string {
  const created = new Date(createdAt);
  const now = new Date();
  const diffMs = now.getTime() - created.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "Just now";
  if (diffMin === 1) return "1 min ago";
  if (diffMin < 60) return `${diffMin} min ago`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours === 1) return "1 hour ago";
  return `${diffHours} hours ago`;
}

export default function KitchenOrderCard({ order }: Props) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xl font-bold text-gray-900">
          Table {order.table_number}
        </span>
        <span className="text-sm text-gray-500">
          {getElapsedTime(order.created_at)}
        </span>
      </div>
      <ul className="space-y-1">
        {order.items.map((item) => (
          <li
            key={item.menu_item_id}
            className="flex justify-between text-sm text-gray-700"
          >
            <span>{item.name}</span>
            <span className="font-medium">×{item.quantity}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
