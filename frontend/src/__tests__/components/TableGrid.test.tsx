import { render, screen } from "@testing-library/react";
import TableGrid from "@/components/TableGrid";
import { TableStatus } from "@/types/order";

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

const TABLES: TableStatus[] = Array.from({ length: 10 }, (_, i) => ({
  table_number: i + 1,
  status: i === 2 ? "active" : "free",
  order_id: i === 2 ? "abc" : null,
  item_count: i === 2 ? 3 : null,
  total: i === 2 ? 240 : null,
}));

describe("TableGrid", () => {
  it("renders 10 table cards", () => {
    render(<TableGrid tables={TABLES} />);
    expect(screen.getAllByRole("button")).toHaveLength(10);
  });

  it("shows correct table numbers", () => {
    render(<TableGrid tables={TABLES} />);
    expect(screen.getByText("Table 1")).toBeInTheDocument();
    expect(screen.getByText("Table 10")).toBeInTheDocument();
  });

  it("shows active badge for active table", () => {
    render(<TableGrid tables={TABLES} />);
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getAllByText("Free")).toHaveLength(9);
  });
});
