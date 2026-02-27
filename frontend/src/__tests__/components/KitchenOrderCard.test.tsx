import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  it("renders Mark Ready button for active orders", () => {
    render(<KitchenOrderCard order={mockOrder} onMarkReady={jest.fn()} />);
    expect(screen.getByRole("button", { name: /mark ready/i })).toBeInTheDocument();
  });

  it("calls onMarkReady with order id when clicked", async () => {
    const user = userEvent.setup();
    const onMarkReady = jest.fn();
    render(<KitchenOrderCard order={mockOrder} onMarkReady={onMarkReady} />);
    await user.click(screen.getByRole("button", { name: /mark ready/i }));
    expect(onMarkReady).toHaveBeenCalledWith("order1");
  });

  it("shows Ready badge for ready orders", () => {
    const readyOrder = { ...mockOrder, status: "ready" as const };
    render(<KitchenOrderCard order={readyOrder} onMarkReady={jest.fn()} />);
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });

  it("does not show Mark Ready button for ready orders", () => {
    const readyOrder = { ...mockOrder, status: "ready" as const };
    render(<KitchenOrderCard order={readyOrder} onMarkReady={jest.fn()} />);
    expect(screen.queryByRole("button", { name: /mark ready/i })).not.toBeInTheDocument();
  });

  it("shows green background for ready orders", () => {
    const readyOrder = { ...mockOrder, status: "ready" as const };
    const { container } = render(<KitchenOrderCard order={readyOrder} />);
    expect(container.firstChild).toHaveClass("bg-green-50");
  });

  it("disables Mark Ready button when markingReady is true", () => {
    render(<KitchenOrderCard order={mockOrder} onMarkReady={jest.fn()} markingReady={true} />);
    expect(screen.getByRole("button", { name: /marking/i })).toBeDisabled();
  });
});
