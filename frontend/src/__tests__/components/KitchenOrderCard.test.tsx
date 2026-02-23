import { render, screen } from "@testing-library/react";
import KitchenOrderCard from "@/components/KitchenOrderCard";
import { Order } from "@/types/order";

const mockOrder: Order = {
  id: "order1",
  table_number: 3,
  status: "active",
  items: [
    { menu_item_id: "1", name: "Veg Momos", price: 80, quantity: 2 },
    { menu_item_id: "2", name: "Chicken Soup", price: 90, quantity: 1 },
  ],
  total: 250,
  created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 min ago
  checked_out_at: null,
};

describe("KitchenOrderCard", () => {
  it("renders table number prominently", () => {
    render(<KitchenOrderCard order={mockOrder} />);
    expect(screen.getByText("Table 3")).toBeInTheDocument();
  });

  it("lists all items with quantities", () => {
    render(<KitchenOrderCard order={mockOrder} />);
    expect(screen.getByText("Veg Momos")).toBeInTheDocument();
    expect(screen.getByText("×2")).toBeInTheDocument();
    expect(screen.getByText("Chicken Soup")).toBeInTheDocument();
    expect(screen.getByText("×1")).toBeInTheDocument();
  });

  it("shows elapsed time string", () => {
    render(<KitchenOrderCard order={mockOrder} />);
    expect(screen.getByText("5 min ago")).toBeInTheDocument();
  });

  it("shows 'Just now' for very recent orders", () => {
    const recentOrder = { ...mockOrder, created_at: new Date().toISOString() };
    render(<KitchenOrderCard order={recentOrder} />);
    expect(screen.getByText("Just now")).toBeInTheDocument();
  });

  it("shows '1 min ago' for a 1-minute-old order", () => {
    const order = { ...mockOrder, created_at: new Date(Date.now() - 60 * 1000).toISOString() };
    render(<KitchenOrderCard order={order} />);
    expect(screen.getByText("1 min ago")).toBeInTheDocument();
  });

  it("shows '1 hour ago' for a 1-hour-old order", () => {
    const order = { ...mockOrder, created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString() };
    render(<KitchenOrderCard order={order} />);
    expect(screen.getByText("1 hour ago")).toBeInTheDocument();
  });

  it("shows hours for multi-hour-old orders", () => {
    const order = { ...mockOrder, created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() };
    render(<KitchenOrderCard order={order} />);
    expect(screen.getByText("3 hours ago")).toBeInTheDocument();
  });
});
