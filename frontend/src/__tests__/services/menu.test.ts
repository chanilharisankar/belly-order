import { getMenu } from "@/services/menu";
import { MenuItem } from "@/types/menu";

const MOCK_ITEMS: MenuItem[] = [
  { id: "1", name: "Veg Momos", category: "momos", price: 80, description: "Steamed dumplings", available: true },
  { id: "2", name: "Chicken Noodles", category: "noodles", price: 120, description: "Spicy noodles", available: true },
];

function mockFetch(response: { ok: boolean; status?: number; statusText?: string; data?: unknown }) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: response.ok,
    status: response.status ?? 200,
    statusText: response.statusText ?? "OK",
    json: async () => response.data,
  } as Response);
}

describe("getMenu", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns menu items on success", async () => {
    mockFetch({ ok: true, data: MOCK_ITEMS });
    const items = await getMenu();
    expect(items).toHaveLength(2);
    expect(items[0].name).toBe("Veg Momos");
  });

  it("returns empty array when menu is empty", async () => {
    mockFetch({ ok: true, data: [] });
    const items = await getMenu();
    expect(items).toEqual([]);
  });

  it("throws on error response", async () => {
    mockFetch({ ok: false, status: 500, statusText: "Internal Server Error" });
    await expect(getMenu()).rejects.toThrow("API error 500");
  });
});
