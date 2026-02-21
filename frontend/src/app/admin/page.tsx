export const dynamic = "force-dynamic";

import { getAllMenu } from "@/services/menu";
import MenuAdminPanel from "@/components/MenuAdminPanel";

export default async function AdminPage() {
  const items = await getAllMenu();
  return <MenuAdminPanel items={items} />;
}
