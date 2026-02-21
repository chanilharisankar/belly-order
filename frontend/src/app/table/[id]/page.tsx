export const dynamic = "force-dynamic";

import { getMenu } from "@/services/menu";
import { getTableOrder } from "@/services/orders";
import { Order } from "@/types/order";
import TableOrderView from "@/components/TableOrderView";

export default async function TablePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tableNum = parseInt(id, 10);

  const [menuItems, initialOrder] = await Promise.all([
    getMenu(),
    getTableOrder(tableNum).catch((): Order | null => null),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Table {id}</h1>
      <TableOrderView tableNum={tableNum} menuItems={menuItems} initialOrder={initialOrder} />
    </div>
  );
}
