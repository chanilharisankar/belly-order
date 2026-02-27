from pydantic import BaseModel, Field


class OrderItemRequest(BaseModel):
    menu_item_id: str
    quantity: int


class UpdateItemQuantityRequest(BaseModel):
    quantity: int = Field(ge=0)


class CreateOrderRequest(BaseModel):
    items: list[OrderItemRequest]


class AddItemsRequest(BaseModel):
    items: list[OrderItemRequest]


class OrderItemResponse(BaseModel):
    menu_item_id: str
    name: str
    price: float
    quantity: int


class OrderResponse(BaseModel):
    id: str
    table_number: int
    status: str
    items: list[OrderItemResponse]
    total: float
    created_at: str
    checked_out_at: str | None


class TableStatus(BaseModel):
    table_number: int
    status: str  # "free" | "active" | "ready"
    order_id: str | None = None
    item_count: int | None = None
    total: float | None = None
