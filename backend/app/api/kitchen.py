from fastapi import APIRouter
from beanie.operators import In

from app.models.order import Order
from app.schemas.order import OrderResponse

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
        created_at=order.created_at.isoformat() + ("" if order.created_at.tzinfo else "+00:00"),
        checked_out_at=None,
    )


@router.get("", response_model=list[OrderResponse])
async def get_kitchen_orders():
    """Return all active orders sorted oldest-first."""
    orders = await Order.find(In(Order.status, ["active", "ready"])).sort("+created_at").to_list()
    return [_to_response(order) for order in orders]
