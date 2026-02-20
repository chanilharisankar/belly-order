import { render, screen } from "@testing-library/react";
import MenuItemCard from "@/components/MenuItemCard";
import { MenuItem } from "@/types/menu";

const ITEM: MenuItem = {
  id: "1",
  name: "Veg Momos",
  category: "momos",
  price: 80,
  description: "Steamed vegetable dumplings",
  available: true,
};

describe("MenuItemCard", () => {
  it("renders item name", () => {
    render(<MenuItemCard item={ITEM} />);
    expect(screen.getByText("Veg Momos")).toBeInTheDocument();
  });

  it("renders price with ₹ symbol", () => {
    render(<MenuItemCard item={ITEM} />);
    expect(screen.getByText("₹80")).toBeInTheDocument();
  });

  it("renders description", () => {
    render(<MenuItemCard item={ITEM} />);
    expect(screen.getByText("Steamed vegetable dumplings")).toBeInTheDocument();
  });
});
