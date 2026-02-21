export const dynamic = "force-dynamic";

import { getMenu } from "@/services/menu";
import MenuPanel from "@/components/MenuPanel";

export default async function TablePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const items = await getMenu();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Table {id}</h1>
      <MenuPanel items={items} />
    </div>
  );
}
