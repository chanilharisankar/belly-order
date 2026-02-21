import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TableCard from "@/components/TableCard";
import { TableStatus } from "@/types/order";

const FREE_TABLE: TableStatus = {
  table_number: 1,
  status: "free",
  order_id: null,
  item_count: null,
  total: null,
};

const ACTIVE_TABLE: TableStatus = {
  table_number: 3,
  status: "active",
  order_id: "abc",
  item_count: 2,
  total: 170,
};

describe("TableCard", () => {
  it("renders table number", () => {
    render(<TableCard table={FREE_TABLE} onClick={jest.fn()} />);
    expect(screen.getByText("Table 1")).toBeInTheDocument();
  });

  it("shows Free badge for free table", () => {
    render(<TableCard table={FREE_TABLE} onClick={jest.fn()} />);
    expect(screen.getByText("Free")).toBeInTheDocument();
  });

  it("shows Active badge with item count and total for active table", () => {
    render(<TableCard table={ACTIVE_TABLE} onClick={jest.fn()} />);
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText(/2 items/)).toBeInTheDocument();
    expect(screen.getByText(/₹170/)).toBeInTheDocument();
  });

  it("calls onClick with table number when clicked", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(<TableCard table={ACTIVE_TABLE} onClick={onClick} />);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledWith(3);
  });
});
