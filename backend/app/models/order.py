from datetime import datetime, timezone

from beanie import Document
from pydantic import BaseModel


class OrderItem(BaseModel):
    menu_item_id: str
    name: str
    price: float
    quantity: int


class Order(Document):
    table_number: int
    status: str = "active"  # "active" | "ready" | "checked_out"
    items: list[OrderItem] = []
    total: float = 0.0
    created_at: datetime = None
    checked_out_at: datetime | None = None

    class Settings:
        name = "orders"

    def __init__(self, **data):
        if "created_at" not in data or data["created_at"] is None:
            data["created_at"] = datetime.now(timezone.utc)
        super().__init__(**data)

    def compute_total(self) -> float:
        return round(sum(item.price * item.quantity for item in self.items), 2)
