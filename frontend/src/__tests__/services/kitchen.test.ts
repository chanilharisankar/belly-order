import { getKitchenOrders, markOrderReady } from "@/services/kitchen";
import { Order } from "@/types/order";

const MOCK_ORDERS: Order[] = [
  {
    id: "order1",
    table_number: 1,
    status: "active",
    items: [{ menu_item_id: "1", name: "Momos", price: 80, quantity: 2 }],
    total: 160,
    created_at: "2024-01-01T10:00:00",
    checked_out_at: null,
  },
  {
    id: "order2",
    table_number: 5,
    status: "active",
    items: [{ menu_item_id: "2", name: "Soup", price: 90, quantity: 1 }],
    total: 90,
    created_at: "2024-01-01T12:00:00",
    checked_out_at: null,
  },
];

function mockFetch(data: unknown, ok = true, status = 200) {
  global.fetch = jest.fn().mockResolvedValue({
    ok,
    status,
    statusText: ok ? "OK" : "Error",
    json: async () => data,
  } as Response);
}

afterEach(() => jest.restoreAllMocks());

describe("getKitchenOrders", () => {
  it("returns sorted active orders", async () => {
    mockFetch(MOCK_ORDERS);
    const orders = await getKitchenOrders();
    expect(orders).toHaveLength(2);
    expect(orders[0].table_number).toBe(1);
    expect(orders[1].table_number).toBe(5);
  });

  it("calls the correct endpoint", async () => {
    mockFetch([]);
    await getKitchenOrders();
    expect(global.fetch).toHaveBeenCalledWith("/api/kitchen/", undefined);
  });

  it("throws on error response", async () => {
    mockFetch(null, false, 500);
    await expect(getKitchenOrders()).rejects.toThrow("API error 500");
  });
});

describe("markOrderReady", () => {
  it("calls correct endpoint with POST", async () => {
    const readyOrder = { ...MOCK_ORDERS[0], status: "ready" };
    mockFetch(readyOrder);
    const result = await markOrderReady("order1");
    expect(result.status).toBe("ready");
    const call = (global.fetch as jest.Mock).mock.calls[0];
    expect(call[0]).toBe("/api/orders/order1/ready");
    expect(call[1].method).toBe("POST");
  });

  it("throws on error response", async () => {
    mockFetch(null, false, 409);
    await expect(markOrderReady("order1")).rejects.toThrow("API error 409");
  });
});
