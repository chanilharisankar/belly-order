import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import OrderSummary from "@/components/OrderSummary";
import { Order } from "@/types/order";

const MOCK_ORDER: Order = {
  id: "abc",
  table_number: 3,
  status: "active",
  items: [{ menu_item_id: "1", name: "Veg Momos", price: 80, quantity: 2 }],
  total: 160,
  created_at: "2024-01-01T00:00:00",
  checked_out_at: null,
};

const PENDING = [{ menu_item_id: "2", name: "Chicken Soup", price: 90, quantity: 1 }];

describe("OrderSummary", () => {
  it("shows empty message when no items", () => {
    render(<OrderSummary order={null} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} />);
    expect(screen.getByText(/no items yet/i)).toBeInTheDocument();
  });

  it("renders existing order items", () => {
    render(<OrderSummary order={MOCK_ORDER} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} />);
    expect(screen.getByText(/Veg Momos × 2/)).toBeInTheDocument();
  });

  it("renders pending items alongside existing", () => {
    render(<OrderSummary order={MOCK_ORDER} pendingItems={PENDING} onAddToOrder={jest.fn()} saving={false} />);
    expect(screen.getByText(/Chicken Soup × 1/)).toBeInTheDocument();
  });

  it("shows correct total", () => {
    render(<OrderSummary order={MOCK_ORDER} pendingItems={PENDING} onAddToOrder={jest.fn()} saving={false} />);
    expect(screen.getByText("₹250.00")).toBeInTheDocument();
  });

  it("disables Add to Order when no pending items", () => {
    render(<OrderSummary order={MOCK_ORDER} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} />);
    expect(screen.getByRole("button", { name: /add to order/i })).toBeDisabled();
  });

  it("enables Add to Order when pending items exist", () => {
    render(<OrderSummary order={null} pendingItems={PENDING} onAddToOrder={jest.fn()} saving={false} />);
    expect(screen.getByRole("button", { name: /add to order/i })).toBeEnabled();
  });

  it("calls onAddToOrder when button clicked", async () => {
    const user = userEvent.setup();
    const onAddToOrder = jest.fn();
    render(<OrderSummary order={null} pendingItems={PENDING} onAddToOrder={onAddToOrder} saving={false} />);
    await user.click(screen.getByRole("button", { name: /add to order/i }));
    expect(onAddToOrder).toHaveBeenCalled();
  });

  it("shows saving state", () => {
    render(<OrderSummary order={null} pendingItems={PENDING} onAddToOrder={jest.fn()} saving={true} />);
    expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled();
  });
});
