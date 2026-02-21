from unittest.mock import AsyncMock, patch

import pytest
from beanie import init_beanie
from httpx import ASGITransport, AsyncClient
from mongomock_motor import AsyncMongoMockClient

from app.main import app
from app.models.menu import MenuItem
from app.models.order import Order, OrderItem


@pytest.fixture
async def test_db():
    client = AsyncMongoMockClient()
    await init_beanie(
        database=client.get_database("test"),
        document_models=[MenuItem, Order],
    )
    yield
    await MenuItem.get_motor_collection().drop()
    await Order.get_motor_collection().drop()


@pytest.fixture
async def http_client(test_db):
    with patch("app.main.init_db", new_callable=AsyncMock):
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
            yield client


@pytest.fixture
async def sample_menu_items(test_db):
    items = [
        MenuItem(name="Veg Momos", category="momos", price=80.0, description="Steamed dumplings", available=True),
        MenuItem(name="Chicken Soup", category="soups", price=90.0, description="Hot soup", available=True),
    ]
    for item in items:
        await item.insert()
    return items


@pytest.fixture
async def active_order(test_db, sample_menu_items):
    momos = sample_menu_items[0]
    order = Order(
        table_number=3,
        items=[OrderItem(menu_item_id=str(momos.id), name=momos.name, price=momos.price, quantity=2)],
    )
    await order.insert()
    return order
