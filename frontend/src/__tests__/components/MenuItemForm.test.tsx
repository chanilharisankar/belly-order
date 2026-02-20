import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MenuItemForm from "@/components/MenuItemForm";
import { MenuItem } from "@/types/menu";

const ITEM: MenuItem = {
  id: "1",
  name: "Veg Momos",
  category: "momos",
  price: 80,
  description: "Steamed dumplings",
  available: true,
};

describe("MenuItemForm", () => {
  it("renders all fields", () => {
    render(<MenuItemForm onSave={jest.fn()} onCancel={jest.fn()} />);
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/available/i)).toBeInTheDocument();
  });

  it("shows 'Add Item' heading in create mode", () => {
    render(<MenuItemForm onSave={jest.fn()} onCancel={jest.fn()} />);
    expect(screen.getByText("Add Item")).toBeInTheDocument();
  });

  it("shows 'Edit Item' heading and pre-fills data in edit mode", () => {
    render(<MenuItemForm item={ITEM} onSave={jest.fn()} onCancel={jest.fn()} />);
    expect(screen.getByText("Edit Item")).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveValue("Veg Momos");
    expect(screen.getByLabelText(/price/i)).toHaveValue(80);
    expect(screen.getByLabelText(/description/i)).toHaveValue("Steamed dumplings");
    expect(screen.getByLabelText(/available/i)).toBeChecked();
  });

  it("calls onSave with form data on submit", async () => {
    const user = userEvent.setup();
    const onSave = jest.fn();
    render(<MenuItemForm item={ITEM} onSave={onSave} onCancel={jest.fn()} />);

    await user.clear(screen.getByLabelText(/name/i));
    await user.type(screen.getByLabelText(/name/i), "Updated Momos");
    await user.click(screen.getByRole("button", { name: /save/i }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Updated Momos", category: "momos" })
    );
  });

  it("calls onCancel when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const onCancel = jest.fn();
    render(<MenuItemForm onSave={jest.fn()} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalled();
  });
});
