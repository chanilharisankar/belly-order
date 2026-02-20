# M2 — Staff Ordering

**Goal:** Staff can see tables, open an order, add items from the menu, and view the running total.

**Depends on:** M1 (menu display)

---

## Tasks

### 1. Backend — Order Model
- [ ] Implement `backend/app/models/order.py` — `Order` document with `OrderItem` embedded model
- [ ] Implement `backend/app/schemas/order.py` — request/response schemas:
  - `CreateOrderRequest` — `{ items: [{menu_item_id, quantity}] }`
  - `AddItemsRequest` — same shape
  - `OrderResponse` — full order with computed fields
  - `TableStatus` — `{ table_number, status, order_id?, item_count?, total? }`

### 2. Backend — Tables & Orders API
- [ ] Implement `GET /api/tables` in `backend/app/api/tables.py` — returns all 10 tables with status (free/active)
- [ ] Implement `GET /api/tables/{num}/order` — returns active order for a table, or 404
- [ ] Implement `POST /api/tables/{num}/order` in `backend/app/api/orders.py` — creates order, returns 201 or 409 if active order exists
- [ ] Implement `PUT /api/orders/{id}/items` — adds/merges items into an active order
- [ ] Register routers in `main.py`

### 3. Backend — Tests
- [ ] `tests/conftest.py` — add `sample_menu_items` and `active_order` fixtures
- [ ] `tests/unit/test_order_calculations.py`:
  - `test_total_is_sum_of_item_price_times_quantity`
  - `test_total_rounds_to_two_decimal_places`
  - `test_adding_existing_item_increments_quantity`
  - `test_adding_new_item_appends_to_list`
- [ ] `tests/integration/test_tables_api.py`:
  - `test_returns_all_10_tables`
  - `test_active_table_shows_correct_status`
  - `test_free_table_shows_no_order`
- [ ] `tests/integration/test_orders_api.py` (partial — create + add items):
  - `test_create_order_for_free_table` → 201
  - `test_create_order_for_already_active_table` → 409
  - `test_add_items_to_active_order` → 200, items merged
  - `test_add_items_to_nonexistent_order` → 404

### 4. Frontend — Types & Services
- [ ] Implement `frontend/src/types/order.ts` — `Order`, `OrderItem`, `TableStatus` types
- [ ] Implement `frontend/src/services/orders.ts` — `getTables()`, `getTableOrder()`, `createOrder()`, `addItems()`

### 5. Frontend — Components & Pages
- [ ] Create `frontend/src/components/TableCard.tsx` — shows table number, free/active badge, item count + total
- [ ] Create `frontend/src/components/TableGrid.tsx` — renders 10 TableCards
- [ ] Create `frontend/src/components/OrderSummary.tsx` — ordered items with qty x price, running total, "Add to Order" button
- [ ] Update `frontend/src/app/page.tsx` — renders TableGrid, clicking a card navigates to `/table/[id]`
- [ ] Implement `frontend/src/app/table/[id]/page.tsx` — left: MenuPanel with qty selectors, right: OrderSummary

### 6. Frontend — Tests
- [ ] `__tests__/services/orders.test.ts` — MSW handlers, test all service functions
- [ ] `__tests__/components/TableCard.test.tsx` — renders number, free/active badge, onClick
- [ ] `__tests__/components/TableGrid.test.tsx` — renders 10 cards with correct data
- [ ] `__tests__/components/OrderSummary.test.tsx` — renders items, total, disabled/enabled "Add to Order"

## Verification

```bash
cd backend && pytest --cov=app --cov-report=term-missing -v
cd frontend && npx jest --verbose

# Manual: click Table 3 → add momos + drinks → see running total → items persist on page reload
```

## Commit
```
feat: staff ordering with table grid, order creation, and item management
```
