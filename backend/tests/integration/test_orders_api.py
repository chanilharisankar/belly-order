import pytest


@pytest.mark.asyncio
async def test_create_order_for_free_table(http_client, sample_menu_items):
    momos = sample_menu_items[0]
    resp = await http_client.post(
        "/api/orders/tables/5/order",
        json={"items": [{"menu_item_id": str(momos.id), "quantity": 2}]},
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["table_number"] == 5
    assert data["status"] == "active"
    assert len(data["items"]) == 1
    assert data["items"][0]["name"] == "Veg Momos"


@pytest.mark.asyncio
async def test_create_order_for_already_active_table(http_client, active_order, sample_menu_items):
    momos = sample_menu_items[0]
    resp = await http_client.post(
        "/api/orders/tables/3/order",
        json={"items": [{"menu_item_id": str(momos.id), "quantity": 1}]},
    )
    assert resp.status_code == 409


@pytest.mark.asyncio
async def test_add_items_to_active_order(http_client, active_order, sample_menu_items):
    soup = sample_menu_items[1]
    resp = await http_client.put(
        f"/api/orders/{active_order.id}/items",
        json={"items": [{"menu_item_id": str(soup.id), "quantity": 1}]},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 2
    assert any(i["name"] == "Chicken Soup" for i in data["items"])


@pytest.mark.asyncio
async def test_add_items_to_nonexistent_order(http_client, sample_menu_items):
    momos = sample_menu_items[0]
    resp = await http_client.put(
        "/api/orders/000000000000000000000000/items",
        json={"items": [{"menu_item_id": str(momos.id), "quantity": 1}]},
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_update_item_quantity_increase(http_client, active_order, sample_menu_items):
    momos = sample_menu_items[0]
    resp = await http_client.put(
        f"/api/orders/{active_order.id}/items/{momos.id}",
        json={"quantity": 5},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["items"][0]["quantity"] == 5
    assert data["total"] == 5 * 80.0


@pytest.mark.asyncio
async def test_update_item_quantity_decrease(http_client, active_order, sample_menu_items):
    momos = sample_menu_items[0]
    resp = await http_client.put(
        f"/api/orders/{active_order.id}/items/{momos.id}",
        json={"quantity": 1},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["items"][0]["quantity"] == 1
    assert data["total"] == 80.0


@pytest.mark.asyncio
async def test_update_item_quantity_zero_removes_item(http_client, active_order, sample_menu_items):
    """Order has momos; add soup, then remove momos — soup remains."""
    soup = sample_menu_items[1]
    await http_client.put(
        f"/api/orders/{active_order.id}/items",
        json={"items": [{"menu_item_id": str(soup.id), "quantity": 1}]},
    )
    momos = sample_menu_items[0]
    resp = await http_client.put(
        f"/api/orders/{active_order.id}/items/{momos.id}",
        json={"quantity": 0},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 1
    assert data["items"][0]["name"] == "Chicken Soup"


@pytest.mark.asyncio
async def test_update_item_quantity_zero_last_item_deletes_order(http_client, active_order, sample_menu_items):
    momos = sample_menu_items[0]
    resp = await http_client.put(
        f"/api/orders/{active_order.id}/items/{momos.id}",
        json={"quantity": 0},
    )
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_update_item_quantity_order_not_found(http_client, sample_menu_items):
    resp = await http_client.put(
        "/api/orders/000000000000000000000000/items/someid",
        json={"quantity": 3},
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_update_item_quantity_item_not_in_order(http_client, active_order):
    resp = await http_client.put(
        f"/api/orders/{active_order.id}/items/nonexistent",
        json={"quantity": 3},
    )
    assert resp.status_code == 404
