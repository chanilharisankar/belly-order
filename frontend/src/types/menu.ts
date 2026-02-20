export type MenuCategory =
  | "momos"
  | "noodles"
  | "rice"
  | "appetisers"
  | "pasta"
  | "soups"
  | "drinks"
  | "continentals";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  available: boolean;
}

export interface MenuItemFormData {
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  available: boolean;
}
