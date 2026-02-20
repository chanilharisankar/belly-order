import { MenuItem } from "@/types/menu";
import { apiFetch } from "./api";

export async function getMenu(): Promise<MenuItem[]> {
  return apiFetch<MenuItem[]>("/api/menu");
}
