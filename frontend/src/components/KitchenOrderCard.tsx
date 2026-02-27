import { Order } from "@/types/order";

interface Props {
  order: Order;
  onMarkReady?: (orderId: string) => void;
  markingReady?: boolean;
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

export default function KitchenOrderCard({ order, onMarkReady, markingReady }: Props) {
  const isReady = order.status === "ready";

  return (
    <div
      className={`rounded-lg border p-4 ${
        isReady
          ? "bg-green-50 border-green-200"
          : "bg-white border-gray-200"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xl font-bold text-gray-900">
          Table {order.table_number}
        </span>
        <div className="flex items-center gap-2">
          {isReady && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-800">
              Ready
            </span>
          )}
          <span className="text-sm text-gray-500">
            {getElapsedTime(order.created_at)}
          </span>
        </div>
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
      {!isReady && onMarkReady && (
        <button
          onClick={() => onMarkReady(order.id)}
          disabled={markingReady}
          className="mt-3 w-full py-2 px-4 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {markingReady ? "Marking…" : "Mark Ready"}
        </button>
      )}
    </div>
  );
}
