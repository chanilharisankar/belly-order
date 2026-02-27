import { TableStatus } from "@/types/order";

interface Props {
  table: TableStatus;
  onClick: (tableNum: number) => void;
}

export default function TableCard({ table, onClick }: Props) {
  const isActive = table.status === "active";
  const isReady = table.status === "ready";
  const hasOrder = isActive || isReady;

  return (
    <button
      onClick={() => onClick(table.table_number)}
      className={`w-full text-left rounded-lg border p-4 transition-colors ${
        isReady
          ? "border-green-600 bg-green-600 text-white"
          : isActive
            ? "border-gray-900 bg-gray-900 text-white"
            : "border-gray-200 bg-white text-gray-900 hover:border-gray-400"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-lg font-bold">Table {table.table_number}</span>
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            isReady
              ? "bg-white text-green-700"
              : isActive
                ? "bg-white text-gray-900"
                : "bg-gray-100 text-gray-500"
          }`}
        >
          {isReady ? "Ready" : isActive ? "Active" : "Free"}
        </span>
      </div>
      {hasOrder && (
        <div className="text-sm opacity-90">
          <span>{table.item_count} item{table.item_count !== 1 ? "s" : ""}</span>
          <span className="mx-1">·</span>
          <span>₹{table.total}</span>
        </div>
      )}
    </button>
  );
}
