import pytest


VALID_ITEM = {
    "name": "Veg Momos",
    "category": "momos",
    "price": 80.0,
    "description": "Steamed vegetable dumplings",
}


async def test_get_menu_empty_returns_empty_list(http_client):
    r = await http_client.get("/api/menu")
    assert r.status_code == 200
    assert r.json() == []


async def test_get_menu_returns_only_available_items(http_client):
    await http_client.post("/api/menu", json=VALID_ITEM)
    await http_client.post("/api/menu", json={**VALID_ITEM, "name": "Unavailable", "available": False})

    r = await http_client.get("/api/menu")
    assert r.status_code == 200
    items = r.json()
    assert len(items) == 1
    assert items[0]["name"] == "Veg Momos"


async def test_get_menu_item_shape(http_client):
    await http_client.post("/api/menu", json=VALID_ITEM)
    r = await http_client.get("/api/menu")
    item = r.json()[0]
    assert set(item.keys()) == {"id", "name", "category", "price", "description", "available"}


async def test_create_returns_201(http_client):
    r = await http_client.post("/api/menu", json=VALID_ITEM)
    assert r.status_code == 201


async def test_created_item_has_correct_fields(http_client):
    r = await http_client.post("/api/menu", json=VALID_ITEM)
    body = r.json()
    assert body["name"] == "Veg Momos"
    assert body["category"] == "momos"
    assert body["price"] == 80.0
    assert body["available"] is True
    assert "id" in body


async def test_invalid_category_returns_422(http_client):
    r = await http_client.post("/api/menu", json={**VALID_ITEM, "category": "pizza"})
    assert r.status_code == 422


async def test_missing_name_returns_422(http_client):
    r = await http_client.post("/api/menu", json={"category": "momos", "price": 80.0, "description": "desc"})
    assert r.status_code == 422


async def test_bulk_create_returns_201(http_client):
    r = await http_client.post("/api/menu/bulk", json=[VALID_ITEM])
    assert r.status_code == 201


async def test_bulk_create_returns_all_items(http_client):
    items = [
        VALID_ITEM,
        {"name": "Chicken Noodles", "category": "noodles", "price": 120.0, "description": "Spicy noodles"},
    ]
    r = await http_client.post("/api/menu/bulk", json=items)
    assert r.status_code == 201
    assert len(r.json()) == 2


async def test_bulk_empty_list_returns_empty(http_client):
    r = await http_client.post("/api/menu/bulk", json=[])
    assert r.status_code == 201
    assert r.json() == []


async def test_bulk_invalid_item_returns_422(http_client):
    r = await http_client.post("/api/menu/bulk", json=[{**VALID_ITEM, "category": "burger"}])
    assert r.status_code == 422


# --- GET /api/menu/all ---

async def test_get_all_menu_returns_unavailable_items(http_client):
    await http_client.post("/api/menu", json={**VALID_ITEM, "available": False})
    r = await http_client.get("/api/menu/all")
    assert r.status_code == 200
    assert len(r.json()) == 1
    assert r.json()[0]["available"] is False


async def test_get_all_menu_returns_all_items(http_client):
    await http_client.post("/api/menu", json=VALID_ITEM)
    await http_client.post("/api/menu", json={**VALID_ITEM, "name": "Unavailable", "available": False})
    r = await http_client.get("/api/menu/all")
    assert r.status_code == 200
    assert len(r.json()) == 2


# --- PUT /api/menu/{id} ---

async def test_update_menu_item_returns_200(http_client):
    create_r = await http_client.post("/api/menu", json=VALID_ITEM)
    item_id = create_r.json()["id"]
    r = await http_client.put(f"/api/menu/{item_id}", json={**VALID_ITEM, "name": "Updated Momos", "available": True})
    assert r.status_code == 200


async def test_update_menu_item_persists_changes(http_client):
    create_r = await http_client.post("/api/menu", json=VALID_ITEM)
    item_id = create_r.json()["id"]
    await http_client.put(f"/api/menu/{item_id}", json={**VALID_ITEM, "name": "Updated Momos", "price": 99.0, "available": True})
    all_r = await http_client.get("/api/menu/all")
    updated = next(i for i in all_r.json() if i["id"] == item_id)
    assert updated["name"] == "Updated Momos"
    assert updated["price"] == 99.0


async def test_update_nonexistent_item_returns_404(http_client):
    r = await http_client.put("/api/menu/000000000000000000000000", json={**VALID_ITEM, "available": True})
    assert r.status_code == 404


async def test_update_invalid_category_returns_422(http_client):
    create_r = await http_client.post("/api/menu", json=VALID_ITEM)
    item_id = create_r.json()["id"]
    r = await http_client.put(f"/api/menu/{item_id}", json={**VALID_ITEM, "category": "pizza", "available": True})
    assert r.status_code == 422
