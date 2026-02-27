from fastapi import APIRouter, HTTPException
from beanie.operators import In

from app.models.order import Order
from app.schemas.order import OrderResponse, TableStatus

router = APIRouter()

TABLE_NUMBERS = list(range(1, 11))


@router.get("", response_model=list[TableStatus])
async def get_tables():
    active_orders = await Order.find(In(Order.status, ["active", "ready"])).to_list()
    active_by_table = {o.table_number: o for o in active_orders}

    result = []
    for num in TABLE_NUMBERS:
        order = active_by_table.get(num)
        if order:
            result.append(TableStatus(
                table_number=num,
                status=order.status,
                order_id=str(order.id),
                item_count=sum(i.quantity for i in order.items),
                total=order.compute_total(),
            ))
        else:
            result.append(TableStatus(table_number=num, status="free"))
    return result


@router.get("/{num}/order", response_model=OrderResponse)
async def get_table_order(num: int):
    order = await Order.find_one(Order.table_number == num, In(Order.status, ["active", "ready"]))
    if not order:
        raise HTTPException(status_code=404, detail="No active order for this table")
    return _to_response(order)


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
        created_at=order.created_at.isoformat() + ("" if order.created_at.tzinfo else "+00:00"),
        checked_out_at=order.checked_out_at.isoformat() + ("" if order.checked_out_at.tzinfo else "+00:00") if order.checked_out_at else None,
    )
