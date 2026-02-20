import pytest
from pydantic import ValidationError

from app.schemas.menu import MenuItemCreate, MenuItemResponse


def test_valid_payload_passes():
    item = MenuItemCreate(name="Veg Momos", category="momos", price=80.0, description="Steamed dumplings")
    assert item.name == "Veg Momos"
    assert item.available is True


def test_missing_name_raises():
    with pytest.raises(ValidationError):
        MenuItemCreate(category="momos", price=80.0, description="Steamed dumplings")


def test_invalid_category_raises():
    with pytest.raises(ValidationError):
        MenuItemCreate(name="Item", category="pizza", price=80.0, description="desc")


def test_price_must_be_positive():
    with pytest.raises(ValidationError):
        MenuItemCreate(name="Item", category="momos", price=0.0, description="desc")

    with pytest.raises(ValidationError):
        MenuItemCreate(name="Item", category="momos", price=-10.0, description="desc")


def test_response_has_id_field():
    resp = MenuItemResponse(
        id="abc123",
        name="Veg Momos",
        category="momos",
        price=80.0,
        description="desc",
        available=True,
    )
    assert resp.id == "abc123"
