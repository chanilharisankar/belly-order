import { getTables, getTableOrder, createOrder, addItems, checkoutOrder, updateItemQuantity } from "@/services/orders";
import { TableStatus, Order } from "@/types/order";

const MOCK_TABLES: TableStatus[] = [
  { table_number: 1, status: "free", order_id: null, item_count: null, total: null },
  { table_number: 2, status: "active", order_id: "abc", item_count: 3, total: 240 },
];

const MOCK_ORDER: Order = {
  id: "abc",
  table_number: 2,
  status: "active",
  items: [{ menu_item_id: "1", name: "Momos", price: 80, quantity: 3 }],
  total: 240,
  created_at: "2024-01-01T00:00:00",
  checked_out_at: null,
};

function mockFetch(data: unknown, ok = true, status = 200) {
  global.fetch = jest.fn().mockResolvedValue({
    ok,
    status,
    statusText: ok ? "OK" : "Error",
    json: async () => data,
  } as Response);
}

afterEach(() => jest.restoreAllMocks());

describe("getTables", () => {
  it("returns list of table statuses", async () => {
    mockFetch(MOCK_TABLES);
    const tables = await getTables();
    expect(tables).toHaveLength(2);
    expect(tables[0].status).toBe("free");
    expect(tables[1].status).toBe("active");
  });

  it("throws on error response", async () => {
    mockFetch(null, false, 500);
    await expect(getTables()).rejects.toThrow("API error 500");
  });
});

describe("getTableOrder", () => {
  it("returns active order for table", async () => {
    mockFetch(MOCK_ORDER);
    const order = await getTableOrder(2);
    expect(order.id).toBe("abc");
    expect(order.table_number).toBe(2);
  });

  it("throws 404 when no active order", async () => {
    mockFetch(null, false, 404);
    await expect(getTableOrder(1)).rejects.toThrow("API error 404");
  });
});

describe("createOrder", () => {
  it("posts items and returns created order", async () => {
    mockFetch(MOCK_ORDER, true, 201);
    const order = await createOrder(2, [{ menu_item_id: "1", quantity: 3 }]);
    expect(order.id).toBe("abc");
    const call = (global.fetch as jest.Mock).mock.calls[0];
    expect(call[0]).toBe("/api/orders/tables/2/order");
    expect(call[1].method).toBe("POST");
    expect(JSON.parse(call[1].body)).toMatchObject({ items: [{ menu_item_id: "1", quantity: 3 }] });
  });

  it("throws on 409 conflict", async () => {
    mockFetch(null, false, 409);
    await expect(createOrder(2, [])).rejects.toThrow("API error 409");
  });
});

describe("addItems", () => {
  it("puts items and returns updated order", async () => {
    const updated = { ...MOCK_ORDER, items: [...MOCK_ORDER.items, { menu_item_id: "2", name: "Soup", price: 90, quantity: 1 }] };
    mockFetch(updated);
    const order = await addItems("abc", [{ menu_item_id: "2", quantity: 1 }]);
    expect(order.items).toHaveLength(2);
    const call = (global.fetch as jest.Mock).mock.calls[0];
    expect(call[0]).toBe("/api/orders/abc/items");
    expect(call[1].method).toBe("PUT");
  });

  it("throws on 404", async () => {
    mockFetch(null, false, 404);
    await expect(addItems("bad-id", [])).rejects.toThrow("API error 404");
  });
});

describe("checkoutOrder", () => {
  it("calls correct endpoint with POST", async () => {
    const checkedOut = { ...MOCK_ORDER, status: "checked_out", checked_out_at: "2024-01-01T01:00:00" };
    mockFetch(checkedOut);
    const result = await checkoutOrder("abc");
    expect(result.status).toBe("checked_out");
    const call = (global.fetch as jest.Mock).mock.calls[0];
    expect(call[0]).toBe("/api/orders/abc/checkout");
    expect(call[1].method).toBe("POST");
  });

  it("throws on 409 already checked out", async () => {
    mockFetch(null, false, 409);
    await expect(checkoutOrder("abc")).rejects.toThrow("API error 409");
  });
});

describe("updateItemQuantity", () => {
  it("returns updated order on 200", async () => {
    const updated = { ...MOCK_ORDER, items: [{ ...MOCK_ORDER.items[0], quantity: 5 }] };
    mockFetch(updated);
    const order = await updateItemQuantity("abc", "1", 5);
    expect(order).not.toBeNull();
    expect(order!.items[0].quantity).toBe(5);
    const call = (global.fetch as jest.Mock).mock.calls[0];
    expect(call[0]).toBe("/api/orders/abc/items/1");
    expect(call[1].method).toBe("PUT");
    expect(JSON.parse(call[1].body)).toEqual({ quantity: 5 });
  });

  it("returns null on 204 (order deleted)", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 204,
      statusText: "No Content",
    } as Response);
    const result = await updateItemQuantity("abc", "1", 0);
    expect(result).toBeNull();
  });

  it("throws on error response", async () => {
    mockFetch(null, false, 404);
    await expect(updateItemQuantity("abc", "bad", 1)).rejects.toThrow("API error 404");
  });
});
