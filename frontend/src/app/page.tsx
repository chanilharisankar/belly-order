export const dynamic = "force-dynamic";

import { getTables } from "@/services/orders";
import TableGrid from "@/components/TableGrid";

export default async function TablesPage() {
  const tables = await getTables();
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tables</h1>
      <TableGrid tables={tables} />
    </div>
  );
}
