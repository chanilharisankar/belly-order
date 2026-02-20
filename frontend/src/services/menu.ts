import { MenuItem, MenuItemFormData } from "@/types/menu";
import { apiFetch } from "./api";

export async function getMenu(): Promise<MenuItem[]> {
  return apiFetch<MenuItem[]>("/api/menu");
}

export async function getAllMenu(): Promise<MenuItem[]> {
  return apiFetch<MenuItem[]>("/api/menu/all");
}

export async function createMenuItem(data: MenuItemFormData): Promise<MenuItem> {
  return apiFetch<MenuItem>("/api/menu", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function updateMenuItem(id: string, data: MenuItemFormData): Promise<MenuItem> {
  return apiFetch<MenuItem>(`/api/menu/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
