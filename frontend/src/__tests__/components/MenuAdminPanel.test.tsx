import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MenuAdminPanel from "@/components/MenuAdminPanel";
import { MenuItem } from "@/types/menu";

jest.mock("@/services/menu", () => ({
  createMenuItem: jest.fn(),
  updateMenuItem: jest.fn(),
}));

import { createMenuItem, updateMenuItem } from "@/services/menu";

const ITEMS: MenuItem[] = [
  { id: "1", name: "Veg Momos", category: "momos", price: 80, description: "Steamed dumplings", available: true },
  { id: "2", name: "Chicken Soup", category: "soups", price: 90, description: "Hot soup", available: false },
];

afterEach(() => jest.clearAllMocks());

describe("MenuAdminPanel", () => {
  it("renders all items including unavailable", () => {
    render(<MenuAdminPanel items={ITEMS} />);
    expect(screen.getByText("Veg Momos")).toBeInTheDocument();
    expect(screen.getByText("Chicken Soup")).toBeInTheDocument();
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
  });

  it("shows empty message when no items", () => {
    render(<MenuAdminPanel items={[]} />);
    expect(screen.getByText("No menu items yet.")).toBeInTheDocument();
  });

  it("shows edit form when Edit is clicked", async () => {
    const user = userEvent.setup();
    render(<MenuAdminPanel items={ITEMS} />);
    await user.click(screen.getAllByRole("button", { name: /edit/i })[0]);
    expect(screen.getByText("Edit Item")).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveValue("Veg Momos");
  });

  it("shows add form when Add Item is clicked", async () => {
    const user = userEvent.setup();
    render(<MenuAdminPanel items={ITEMS} />);
    await user.click(screen.getByRole("button", { name: /add item/i }));
    expect(screen.getByText("Add Item")).toBeInTheDocument();
  });

  it("calls updateMenuItem and shows success message on save", async () => {
    const user = userEvent.setup();
    const updated = { ...ITEMS[0], name: "Updated Momos" };
    (updateMenuItem as jest.Mock).mockResolvedValue(updated);

    render(<MenuAdminPanel items={ITEMS} />);
    await user.click(screen.getAllByRole("button", { name: /edit/i })[0]);
    await user.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() => expect(screen.getByText("Item updated.")).toBeInTheDocument());
    expect(updateMenuItem).toHaveBeenCalledWith("1", expect.any(Object));
  });

  it("calls createMenuItem and shows success message on add", async () => {
    const user = userEvent.setup();
    const created: MenuItem = { id: "3", name: "New Rice", category: "rice", price: 100, description: "Rice dish", available: true };
    (createMenuItem as jest.Mock).mockResolvedValue(created);

    render(<MenuAdminPanel items={[]} />);
    await user.click(screen.getByRole("button", { name: /add item/i }));

    await user.type(screen.getByLabelText(/name/i), "New Rice");
    await user.type(screen.getByLabelText(/description/i), "Rice dish");
    await user.type(screen.getByLabelText(/price/i), "100");
    await user.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() => expect(screen.getByText("Item added.")).toBeInTheDocument());
    expect(createMenuItem).toHaveBeenCalled();
  });

  it("shows error message when save fails", async () => {
    const user = userEvent.setup();
    (updateMenuItem as jest.Mock).mockRejectedValue(new Error("Network error"));

    render(<MenuAdminPanel items={ITEMS} />);
    await user.click(screen.getAllByRole("button", { name: /edit/i })[0]);
    await user.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() => expect(screen.getByText(/failed to save/i)).toBeInTheDocument());
  });
});
