import { getMenu, getAllMenu, createMenuItem, updateMenuItem } from "@/services/menu";
import { MenuItem, MenuItemFormData } from "@/types/menu";

const MOCK_ITEMS: MenuItem[] = [
  { id: "1", name: "Veg Momos", category: "momos", price: 80, description: "Steamed dumplings", available: true },
  { id: "2", name: "Chicken Noodles", category: "noodles", price: 120, description: "Spicy noodles", available: false },
];

const FORM_DATA: MenuItemFormData = {
  name: "New Item",
  category: "rice",
  price: 100,
  description: "A rice dish",
  available: true,
};

function mockFetch(response: { ok: boolean; status?: number; statusText?: string; data?: unknown }) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: response.ok,
    status: response.status ?? 200,
    statusText: response.statusText ?? "OK",
    json: async () => response.data,
  } as Response);
}

afterEach(() => jest.restoreAllMocks());

describe("getMenu", () => {
  it("returns available items on success", async () => {
    mockFetch({ ok: true, data: [MOCK_ITEMS[0]] });
    const items = await getMenu();
    expect(items).toHaveLength(1);
    expect(items[0].name).toBe("Veg Momos");
  });

  it("returns empty array when empty", async () => {
    mockFetch({ ok: true, data: [] });
    expect(await getMenu()).toEqual([]);
  });

  it("throws on error response", async () => {
    mockFetch({ ok: false, status: 500, statusText: "Internal Server Error" });
    await expect(getMenu()).rejects.toThrow("API error 500");
  });
});

describe("getAllMenu", () => {
  it("returns all items including unavailable", async () => {
    mockFetch({ ok: true, data: MOCK_ITEMS });
    const items = await getAllMenu();
    expect(items).toHaveLength(2);
    expect(items.some((i) => !i.available)).toBe(true);
  });

  it("throws on error", async () => {
    mockFetch({ ok: false, status: 500, statusText: "Server Error" });
    await expect(getAllMenu()).rejects.toThrow("API error 500");
  });
});

describe("createMenuItem", () => {
  it("posts data and returns created item", async () => {
    const created = { id: "3", ...FORM_DATA };
    mockFetch({ ok: true, status: 201, data: created });
    const result = await createMenuItem(FORM_DATA);
    expect(result.id).toBe("3");
    expect(result.name).toBe("New Item");
    const call = (global.fetch as jest.Mock).mock.calls[0];
    expect(call[0]).toBe("/api/menu");
    expect(JSON.parse(call[1].body)).toMatchObject({ name: "New Item" });
  });

  it("throws on error", async () => {
    mockFetch({ ok: false, status: 422, statusText: "Unprocessable Entity" });
    await expect(createMenuItem(FORM_DATA)).rejects.toThrow("API error 422");
  });
});

describe("updateMenuItem", () => {
  it("puts data and returns updated item", async () => {
    const updated = { id: "1", ...FORM_DATA };
    mockFetch({ ok: true, data: updated });
    const result = await updateMenuItem("1", FORM_DATA);
    expect(result.id).toBe("1");
    const call = (global.fetch as jest.Mock).mock.calls[0];
    expect(call[0]).toBe("/api/menu/1");
    expect(call[1].method).toBe("PUT");
  });

  it("throws on 404", async () => {
    mockFetch({ ok: false, status: 404, statusText: "Not Found" });
    await expect(updateMenuItem("999", FORM_DATA)).rejects.toThrow("API error 404");
  });
});
