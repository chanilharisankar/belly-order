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
    expect(screen.getByText("Veg Momos")).toBeInTheDocument();
    expect(screen.getByLabelText(/increase veg momos quantity/i)).toBeInTheDocument();
  });

  it("renders pending items alongside existing", () => {
    render(<OrderSummary order={MOCK_ORDER} pendingItems={PENDING} onAddToOrder={jest.fn()} saving={false} />);
    expect(screen.getByText("Chicken Soup")).toBeInTheDocument();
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

  it("renders +/- buttons for existing items", () => {
    render(<OrderSummary order={MOCK_ORDER} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} />);
    expect(screen.getByLabelText(/decrease veg momos quantity/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/increase veg momos quantity/i)).toBeInTheDocument();
  });

  it("renders +/- buttons for pending items", () => {
    render(<OrderSummary order={null} pendingItems={PENDING} onAddToOrder={jest.fn()} saving={false} />);
    expect(screen.getByLabelText(/decrease pending chicken soup quantity/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/increase pending chicken soup quantity/i)).toBeInTheDocument();
  });

  it("calls onItemIncrement when + clicked on existing item", async () => {
    const user = userEvent.setup();
    const onItemIncrement = jest.fn();
    render(
      <OrderSummary order={MOCK_ORDER} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} onItemIncrement={onItemIncrement} />
    );
    await user.click(screen.getByLabelText(/increase veg momos quantity/i));
    expect(onItemIncrement).toHaveBeenCalledWith("1");
  });

  it("calls onItemDecrement when - clicked on existing item", async () => {
    const user = userEvent.setup();
    const onItemDecrement = jest.fn();
    render(
      <OrderSummary order={MOCK_ORDER} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} onItemDecrement={onItemDecrement} />
    );
    await user.click(screen.getByLabelText(/decrease veg momos quantity/i));
    expect(onItemDecrement).toHaveBeenCalledWith("1");
  });

  it("calls onPendingIncrement when + clicked on pending item", async () => {
    const user = userEvent.setup();
    const onPendingIncrement = jest.fn();
    render(
      <OrderSummary order={null} pendingItems={PENDING} onAddToOrder={jest.fn()} saving={false} onPendingIncrement={onPendingIncrement} />
    );
    await user.click(screen.getByLabelText(/increase pending chicken soup quantity/i));
    expect(onPendingIncrement).toHaveBeenCalledWith("2");
  });

  it("calls onPendingDecrement when - clicked on pending item", async () => {
    const user = userEvent.setup();
    const onPendingDecrement = jest.fn();
    render(
      <OrderSummary order={null} pendingItems={PENDING} onAddToOrder={jest.fn()} saving={false} onPendingDecrement={onPendingDecrement} />
    );
    await user.click(screen.getByLabelText(/decrease pending chicken soup quantity/i));
    expect(onPendingDecrement).toHaveBeenCalledWith("2");
  });

  it("shows Checkout button when order exists and no pending items", () => {
    render(
      <OrderSummary order={MOCK_ORDER} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} onCheckout={jest.fn()} />
    );
    expect(screen.getByRole("button", { name: /checkout/i })).toBeInTheDocument();
  });

  it("hides Checkout button when pending items exist", () => {
    render(
      <OrderSummary order={MOCK_ORDER} pendingItems={PENDING} onAddToOrder={jest.fn()} saving={false} onCheckout={jest.fn()} />
    );
    expect(screen.queryByRole("button", { name: /checkout/i })).not.toBeInTheDocument();
  });

  it("hides Checkout button when no onCheckout prop", () => {
    render(
      <OrderSummary order={MOCK_ORDER} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} />
    );
    expect(screen.queryByRole("button", { name: /checkout/i })).not.toBeInTheDocument();
  });

  it("hides Checkout button when no order", () => {
    render(
      <OrderSummary order={null} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} onCheckout={jest.fn()} />
    );
    expect(screen.queryByRole("button", { name: /checkout/i })).not.toBeInTheDocument();
  });

  it("calls onCheckout when Checkout button is clicked", async () => {
    const user = userEvent.setup();
    const onCheckout = jest.fn();
    render(
      <OrderSummary order={MOCK_ORDER} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} onCheckout={onCheckout} />
    );
    await user.click(screen.getByRole("button", { name: /checkout/i }));
    expect(onCheckout).toHaveBeenCalled();
  });

  it("disables Checkout button when checkingOut is true", () => {
    render(
      <OrderSummary order={MOCK_ORDER} pendingItems={[]} onAddToOrder={jest.fn()} saving={false} onCheckout={jest.fn()} checkingOut={true} />
    );
    expect(screen.getByRole("button", { name: /checking out/i })).toBeDisabled();
  });
});
