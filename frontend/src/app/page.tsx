"use client";

import { useEffect, useState } from "react";
import { TableStatus } from "@/types/order";
import { getTables } from "@/services/orders";
import TableGrid from "@/components/TableGrid";

export default function TablesPage() {
  const [tables, setTables] = useState<TableStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchTables() {
      try {
        const data = await getTables();
        if (active) setTables(data);
      } catch {
        // silently retry on next poll
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchTables();
    const interval = setInterval(fetchTables, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Tables</h1>
        <p className="text-gray-500">Loading tables...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tables</h1>
      <TableGrid tables={tables} />
    </div>
  );
}
