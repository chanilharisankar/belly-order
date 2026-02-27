from datetime import datetime, timedelta, timezone

import pytest

from app.models.order import Order, OrderItem


@pytest.mark.asyncio
async def test_returns_only_active_orders(http_client, sample_menu_items):
    momos = sample_menu_items[0]
    item = OrderItem(menu_item_id=str(momos.id), name=momos.name, price=momos.price, quantity=1)

    await Order(table_number=1, items=[item]).insert()
    await Order(table_number=2, items=[item]).insert()

    resp = await http_client.get("/api/kitchen")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 2
    assert all(o["status"] in ("active", "ready") for o in data)


@pytest.mark.asyncio
async def test_orders_sorted_oldest_first(http_client, sample_menu_items):
    momos = sample_menu_items[0]
    item = OrderItem(menu_item_id=str(momos.id), name=momos.name, price=momos.price, quantity=1)

    older = Order(table_number=1, items=[item], created_at=datetime(2024, 1, 1, 10, 0))
    newer = Order(table_number=2, items=[item], created_at=datetime(2024, 1, 1, 12, 0))
    await newer.insert()
    await older.insert()

    resp = await http_client.get("/api/kitchen")
    data = resp.json()
    assert data[0]["table_number"] == 1
    assert data[1]["table_number"] == 2


@pytest.mark.asyncio
async def test_checked_out_orders_not_shown(http_client, sample_menu_items):
    momos = sample_menu_items[0]
    item = OrderItem(menu_item_id=str(momos.id), name=momos.name, price=momos.price, quantity=1)

    await Order(table_number=1, items=[item]).insert()
    await Order(
        table_number=2,
        items=[item],
        status="checked_out",
        total=momos.price,
        checked_out_at=datetime.now(timezone.utc),
    ).insert()

    resp = await http_client.get("/api/kitchen")
    data = resp.json()
    assert len(data) == 1
    assert data[0]["table_number"] == 1


@pytest.mark.asyncio
async def test_returns_ready_orders_too(http_client, sample_menu_items):
    momos = sample_menu_items[0]
    item = OrderItem(menu_item_id=str(momos.id), name=momos.name, price=momos.price, quantity=1)

    await Order(table_number=1, items=[item]).insert()
    await Order(table_number=2, items=[item], status="ready").insert()

    resp = await http_client.get("/api/kitchen")
    data = resp.json()
    assert len(data) == 2
    statuses = {o["status"] for o in data}
    assert statuses == {"active", "ready"}


@pytest.mark.asyncio
async def test_ready_orders_sorted_with_active(http_client, sample_menu_items):
    momos = sample_menu_items[0]
    item = OrderItem(menu_item_id=str(momos.id), name=momos.name, price=momos.price, quantity=1)

    older_ready = Order(table_number=1, items=[item], status="ready", created_at=datetime(2024, 1, 1, 10, 0))
    newer_active = Order(table_number=2, items=[item], created_at=datetime(2024, 1, 1, 12, 0))
    await newer_active.insert()
    await older_ready.insert()

    resp = await http_client.get("/api/kitchen")
    data = resp.json()
    assert data[0]["table_number"] == 1
    assert data[0]["status"] == "ready"
    assert data[1]["table_number"] == 2
    assert data[1]["status"] == "active"
