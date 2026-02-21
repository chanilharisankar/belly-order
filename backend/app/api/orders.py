from fastapi import APIRouter, HTTPException
from bson import ObjectId

from app.models.menu import MenuItem
from app.models.order import Order, OrderItem
from app.schemas.order import AddItemsRequest, CreateOrderRequest, OrderResponse

router = APIRouter()


def _to_response(order: Order) -> OrderResponse:
    return OrderResponse(
        id=str(order.id),
        table_number=order.table_number,
        status=order.status,
        items=[
            {"menu_item_id": i.menu_item_id, "name": i.name, "price": i.price, "quantity": i.quantity}
            for i in order.items
        ],
        total=order.compute_total(),
        created_at=order.created_at.isoformat(),
        checked_out_at=order.checked_out_at.isoformat() if order.checked_out_at else None,
    )


@router.post("/tables/{num}/order", response_model=OrderResponse, status_code=201)
async def create_order(num: int, body: CreateOrderRequest):
    existing = await Order.find_one(Order.table_number == num, Order.status == "active")
    if existing:
        raise HTTPException(status_code=409, detail="Table already has an active order")

    items = await _resolve_items(body.items)
    order = Order(table_number=num, items=items)
    await order.insert()
    return _to_response(order)


@router.put("/{order_id}/items", response_model=OrderResponse)
async def add_items(order_id: str, body: AddItemsRequest):
    order = await Order.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    new_items = await _resolve_items(body.items)
    for new_item in new_items:
        existing = next((i for i in order.items if i.menu_item_id == new_item.menu_item_id), None)
        if existing:
            existing.quantity += new_item.quantity
        else:
            order.items.append(new_item)

    await order.save()
    return _to_response(order)


async def _resolve_items(item_requests) -> list[OrderItem]:
    result = []
    for req in item_requests:
        menu_item = await MenuItem.get(req.menu_item_id)
        if not menu_item:
            raise HTTPException(status_code=404, detail=f"Menu item {req.menu_item_id} not found")
        result.append(OrderItem(
            menu_item_id=req.menu_item_id,
            name=menu_item.name,
            price=menu_item.price,
            quantity=req.quantity,
        ))
    return result
