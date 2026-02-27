import pytest

from app.models.order import Order, OrderItem


@pytest.mark.asyncio
async def test_returns_all_10_tables(http_client, test_db):
    resp = await http_client.get("/api/tables")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 10
    assert all(t["table_number"] == i + 1 for i, t in enumerate(data))


@pytest.mark.asyncio
async def test_active_table_shows_correct_status(http_client, active_order):
    resp = await http_client.get("/api/tables")
    assert resp.status_code == 200
    table3 = next(t for t in resp.json() if t["table_number"] == 3)
    assert table3["status"] == "active"
    assert table3["order_id"] == str(active_order.id)
    assert table3["item_count"] == 2


@pytest.mark.asyncio
async def test_free_table_shows_no_order(http_client, test_db):
    resp = await http_client.get("/api/tables")
    assert resp.status_code == 200
    table1 = next(t for t in resp.json() if t["table_number"] == 1)
    assert table1["status"] == "free"
    assert table1["order_id"] is None


@pytest.mark.asyncio
async def test_ready_table_shows_ready_status(http_client, sample_menu_items):
    momos = sample_menu_items[0]
    order = Order(
        table_number=5,
        status="ready",
        items=[OrderItem(menu_item_id=str(momos.id), name=momos.name, price=momos.price, quantity=2)],
    )
    await order.insert()
    resp = await http_client.get("/api/tables")
    table5 = next(t for t in resp.json() if t["table_number"] == 5)
    assert table5["status"] == "ready"
    assert table5["order_id"] == str(order.id)
    assert table5["item_count"] == 2


@pytest.mark.asyncio
async def test_get_table_order_for_ready_table(http_client, sample_menu_items):
    momos = sample_menu_items[0]
    order = Order(
        table_number=5,
        status="ready",
        items=[OrderItem(menu_item_id=str(momos.id), name=momos.name, price=momos.price, quantity=1)],
    )
    await order.insert()
    resp = await http_client.get("/api/tables/5/order")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ready"
    assert data["table_number"] == 5
