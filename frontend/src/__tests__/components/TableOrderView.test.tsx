import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TableOrderView from "@/components/TableOrderView";
import { MenuItem } from "@/types/menu";
import { Order } from "@/types/order";

jest.mock("@/services/orders", () => ({
  createOrder: jest.fn(),
  addItems: jest.fn(),
  updateItemQuantity: jest.fn(),
  checkoutOrder: jest.fn(),
}));

import { createOrder, addItems, updateItemQuantity, checkoutOrder } from "@/services/orders";

const MENU_ITEMS: MenuItem[] = [
  { id: "1", name: "Veg Momos", category: "momos", price: 80, description: "Steamed dumplings", available: true },
  { id: "2", name: "Chicken Momos", category: "momos", price: 100, description: "Steamed chicken", available: true },
  { id: "3", name: "Fried Rice", category: "rice", price: 120, description: "Fried rice", available: true },
];

const MOCK_ORDER: Order = {
  id: "ord1",
  table_number: 3,
  status: "active",
  items: [{ menu_item_id: "1", name: "Veg Momos", price: 80, quantity: 2 }],
  total: 160,
  created_at: "2024-01-01T00:00:00",
  checked_out_at: null,
};

afterEach(() => jest.clearAllMocks());

describe("TableOrderView", () => {
  it("renders category tabs", () => {
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);
    expect(screen.getByRole("tab", { name: "momos" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "rice" })).toBeInTheDocument();
  });

  it("shows menu items for the default category (momos)", () => {
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);
    expect(screen.getByText("Veg Momos")).toBeInTheDocument();
    expect(screen.getByText("Chicken Momos")).toBeInTheDocument();
    expect(screen.queryByText("Fried Rice")).not.toBeInTheDocument();
  });

  it("switches category when tab is clicked", async () => {
    const user = userEvent.setup();
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);
    await user.click(screen.getByRole("tab", { name: "rice" }));
    expect(screen.getByText("Fried Rice")).toBeInTheDocument();
    expect(screen.queryByText("Veg Momos")).not.toBeInTheDocument();
  });

  it("shows empty message for category with no items", async () => {
    const user = userEvent.setup();
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);
    await user.click(screen.getByRole("tab", { name: "soups" }));
    expect(screen.getByText(/no items in this category/i)).toBeInTheDocument();
  });

  it("adds item to pending when menu item is clicked", async () => {
    const user = userEvent.setup();
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);
    await user.click(screen.getByText("Veg Momos").closest("button")!);
    expect(screen.getByRole("button", { name: /add to order/i })).toBeEnabled();
  });

  it("increments pending quantity when same item clicked twice", async () => {
    const user = userEvent.setup();
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);
    const btn = screen.getByText("Veg Momos").closest("button")!;
    await user.click(btn);
    await user.click(btn);
    // Quantity should be 2 — check via the pending item display
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("creates a new order when no existing order", async () => {
    const user = userEvent.setup();
    const created: Order = { ...MOCK_ORDER, id: "new1" };
    (createOrder as jest.Mock).mockResolvedValue(created);

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);
    await user.click(screen.getByText("Veg Momos").closest("button")!);
    await user.click(screen.getByRole("button", { name: /add to order/i }));

    await waitFor(() => expect(createOrder).toHaveBeenCalledWith(3, [{ menu_item_id: "1", quantity: 1 }]));
  });

  it("adds items to existing order", async () => {
    const user = userEvent.setup();
    const updated: Order = {
      ...MOCK_ORDER,
      items: [...MOCK_ORDER.items, { menu_item_id: "2", name: "Chicken Momos", price: 100, quantity: 1 }],
    };
    (addItems as jest.Mock).mockResolvedValue(updated);

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={MOCK_ORDER} />);
    await user.click(screen.getByText("Chicken Momos").closest("button")!);
    await user.click(screen.getByRole("button", { name: /add to order/i }));

    await waitFor(() => expect(addItems).toHaveBeenCalledWith("ord1", [{ menu_item_id: "2", quantity: 1 }]));
  });

  it("shows error when createOrder fails", async () => {
    const user = userEvent.setup();
    (createOrder as jest.Mock).mockRejectedValue(new Error("Network error"));

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);
    await user.click(screen.getByText("Veg Momos").closest("button")!);
    await user.click(screen.getByRole("button", { name: /add to order/i }));

    await waitFor(() => expect(screen.getByText(/failed to save order/i)).toBeInTheDocument());
  });

  it("increments existing order item quantity", async () => {
    const user = userEvent.setup();
    const updated: Order = {
      ...MOCK_ORDER,
      items: [{ ...MOCK_ORDER.items[0], quantity: 3 }],
    };
    (updateItemQuantity as jest.Mock).mockResolvedValue(updated);

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={MOCK_ORDER} />);
    await user.click(screen.getByLabelText(/increase veg momos quantity/i));

    await waitFor(() => expect(updateItemQuantity).toHaveBeenCalledWith("ord1", "1", 3));
  });

  it("decrements existing order item quantity", async () => {
    const user = userEvent.setup();
    const updated: Order = {
      ...MOCK_ORDER,
      items: [{ ...MOCK_ORDER.items[0], quantity: 1 }],
    };
    (updateItemQuantity as jest.Mock).mockResolvedValue(updated);

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={MOCK_ORDER} />);
    await user.click(screen.getByLabelText(/decrease veg momos quantity/i));

    await waitFor(() => expect(updateItemQuantity).toHaveBeenCalledWith("ord1", "1", 1));
  });

  it("shows error when updateItemQuantity fails on increment", async () => {
    const user = userEvent.setup();
    (updateItemQuantity as jest.Mock).mockRejectedValue(new Error("fail"));

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={MOCK_ORDER} />);
    await user.click(screen.getByLabelText(/increase veg momos quantity/i));

    await waitFor(() => expect(screen.getByText(/failed to update quantity/i)).toBeInTheDocument());
  });

  it("shows error when updateItemQuantity fails on decrement", async () => {
    const user = userEvent.setup();
    (updateItemQuantity as jest.Mock).mockRejectedValue(new Error("fail"));

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={MOCK_ORDER} />);
    await user.click(screen.getByLabelText(/decrease veg momos quantity/i));

    await waitFor(() => expect(screen.getByText(/failed to update quantity/i)).toBeInTheDocument());
  });

  it("increments and decrements pending items via OrderSummary buttons", async () => {
    const user = userEvent.setup();
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);

    // Add a pending item
    await user.click(screen.getByText("Veg Momos").closest("button")!);

    // Increment pending
    await user.click(screen.getByLabelText(/increase pending veg momos quantity/i));
    expect(screen.getByText("2")).toBeInTheDocument();

    // Decrement pending
    await user.click(screen.getByLabelText(/decrease pending veg momos quantity/i));
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("removes pending item when decremented to zero", async () => {
    const user = userEvent.setup();
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);

    await user.click(screen.getByText("Veg Momos").closest("button")!);
    await user.click(screen.getByLabelText(/decrease pending veg momos quantity/i));

    // Add to order button should be disabled (no pending items)
    expect(screen.getByRole("button", { name: /add to order/i })).toBeDisabled();
  });

  it("renders existing order items from initialOrder", () => {
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={MOCK_ORDER} />);
    expect(screen.getAllByText("Veg Momos").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("₹160.00")).toBeInTheDocument();
  });

  it("clears pending items after successful order creation", async () => {
    const user = userEvent.setup();
    (createOrder as jest.Mock).mockResolvedValue(MOCK_ORDER);

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={null} />);
    await user.click(screen.getByText("Veg Momos").closest("button")!);
    await user.click(screen.getByRole("button", { name: /add to order/i }));

    await waitFor(() => expect(createOrder).toHaveBeenCalled());
    // After order created, "Add to Order" button should be disabled (pending cleared)
    expect(screen.getByRole("button", { name: /add to order/i })).toBeDisabled();
  });

  it("shows Checkout button when order exists and no pending items", () => {
    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={MOCK_ORDER} />);
    expect(screen.getByRole("button", { name: /checkout/i })).toBeInTheDocument();
  });

  it("calls checkoutOrder and clears order on success", async () => {
    const user = userEvent.setup();
    const checkedOut = { ...MOCK_ORDER, status: "checked_out" as const };
    (checkoutOrder as jest.Mock).mockResolvedValue(checkedOut);

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={MOCK_ORDER} />);
    await user.click(screen.getByRole("button", { name: /checkout/i }));

    await waitFor(() => expect(checkoutOrder).toHaveBeenCalledWith("ord1"));
    // After checkout, order should be cleared — shows empty message
    expect(screen.getByText(/no items yet/i)).toBeInTheDocument();
  });

  it("shows error when checkout fails", async () => {
    const user = userEvent.setup();
    (checkoutOrder as jest.Mock).mockRejectedValue(new Error("fail"));

    render(<TableOrderView tableNum={3} menuItems={MENU_ITEMS} initialOrder={MOCK_ORDER} />);
    await user.click(screen.getByRole("button", { name: /checkout/i }));

    await waitFor(() => expect(screen.getByText(/failed to checkout/i)).toBeInTheDocument());
  });
});
