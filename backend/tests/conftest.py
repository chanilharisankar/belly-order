from unittest.mock import AsyncMock, patch

import pytest
from beanie import init_beanie
from httpx import ASGITransport, AsyncClient
from mongomock_motor import AsyncMongoMockClient

from app.main import app
from app.models.menu import MenuItem


@pytest.fixture
async def test_db():
    client = AsyncMongoMockClient()
    await init_beanie(database=client.get_database("test"), document_models=[MenuItem])
    yield
    await MenuItem.get_motor_collection().drop()


@pytest.fixture
async def http_client(test_db):
    with patch("app.main.init_db", new_callable=AsyncMock):
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
            yield client
