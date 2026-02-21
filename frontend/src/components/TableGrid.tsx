"use client";

import { useRouter } from "next/navigation";
import { TableStatus } from "@/types/order";
import TableCard from "./TableCard";

export default function TableGrid({ tables }: { tables: TableStatus[] }) {
  const router = useRouter();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {tables.map((table) => (
        <TableCard
          key={table.table_number}
          table={table}
          onClick={(num) => router.push(`/table/${num}`)}
        />
      ))}
    </div>
  );
}
