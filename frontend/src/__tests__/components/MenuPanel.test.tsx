import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MenuPanel from "@/components/MenuPanel";
import { MenuItem } from "@/types/menu";

const ITEMS: MenuItem[] = [
  { id: "1", name: "Veg Momos", category: "momos", price: 80, description: "Steamed dumplings", available: true },
  { id: "2", name: "Chicken Momos", category: "momos", price: 100, description: "Chicken dumplings", available: true },
  { id: "3", name: "Chicken Noodles", category: "noodles", price: 120, description: "Spicy noodles", available: true },
];

describe("MenuPanel", () => {
  it("renders all 8 category tabs", () => {
    render(<MenuPanel items={ITEMS} />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(8);
  });

  it("shows momos items by default (first tab)", () => {
    render(<MenuPanel items={ITEMS} />);
    expect(screen.getByText("Veg Momos")).toBeInTheDocument();
    expect(screen.getByText("Chicken Momos")).toBeInTheDocument();
    expect(screen.queryByText("Chicken Noodles")).not.toBeInTheDocument();
  });

  it("filters items when a different tab is clicked", async () => {
    const user = userEvent.setup();
    render(<MenuPanel items={ITEMS} />);

    await user.click(screen.getByRole("tab", { name: /noodles/i }));

    expect(screen.getByText("Chicken Noodles")).toBeInTheDocument();
    expect(screen.queryByText("Veg Momos")).not.toBeInTheDocument();
  });

  it("shows empty message when category has no items", async () => {
    const user = userEvent.setup();
    render(<MenuPanel items={ITEMS} />);

    await user.click(screen.getByRole("tab", { name: /rice/i }));

    expect(screen.getByText("No items in this category.")).toBeInTheDocument();
  });
});
