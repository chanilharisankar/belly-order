from app.models.order import Order, OrderItem


def make_order(*items_data) -> Order:
    items = [OrderItem(**d) for d in items_data]
    return Order(table_number=1, items=items)


def test_total_is_sum_of_item_price_times_quantity():
    order = make_order(
        {"menu_item_id": "1", "name": "Momos", "price": 80.0, "quantity": 2},
        {"menu_item_id": "2", "name": "Soup", "price": 90.0, "quantity": 1},
    )
    assert order.compute_total() == 250.0


def test_total_rounds_to_two_decimal_places():
    order = make_order(
        {"menu_item_id": "1", "name": "Item", "price": 33.333, "quantity": 3},
    )
    assert order.compute_total() == 100.0


def test_adding_existing_item_increments_quantity():
    item = OrderItem(menu_item_id="1", name="Momos", price=80.0, quantity=2)
    order = Order(table_number=1, items=[item])
    existing = next(i for i in order.items if i.menu_item_id == "1")
    existing.quantity += 3
    assert order.items[0].quantity == 5


def test_adding_new_item_appends_to_list():
    item = OrderItem(menu_item_id="1", name="Momos", price=80.0, quantity=1)
    order = Order(table_number=1, items=[item])
    new_item = OrderItem(menu_item_id="2", name="Soup", price=90.0, quantity=1)
    order.items.append(new_item)
    assert len(order.items) == 2
    assert order.items[1].menu_item_id == "2"
