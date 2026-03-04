# M6 — Kitchen "Mark Ready" + Table Auto-Refresh + Checkout

## Context

Kitchen staff need to mark orders as done so table staff know food is ready for pickup. Currently orders only have `active` and `checked_out` statuses with no way for kitchen to signal completion. This adds a `ready` intermediate status, visual indicators on the table grid, auto-polling on the tables page, and a checkout flow.

**Order lifecycle:** `active` → `ready` → `checked_out`

**Design decisions:**
- Ready orders STAY visible in kitchen view (with green "Ready" badge)
- Adding items to a ready order does NOT revert status to active
- Staff can checkout from either active or ready status
- Table grid auto-polls every 10s (same pattern as kitchen)

---

## Task 1: Backend — New Endpoints + Query Updates

**Files:** `backend/app/api/orders.py`, `backend/app/api/kitchen.py`, `backend/app/api/tables.py`, `backend/app/models/order.py`, `backend/app/schemas/order.py`

### New endpoints in `orders.py`:
- `POST /api/orders/{id}/ready` — sets status to `"ready"`. 409 if not active.
- `POST /api/orders/{id}/checkout` — sets status to `"checked_out"`, computes total, sets `checked_out_at`. Accepts both active and ready. 409 if already checked out.

### Query updates:
- **`kitchen.py`**: `GET /api/kitchen` returns both `active` AND `ready` orders (sorted oldest-first)
- **`tables.py`**: `GET /api/tables` queries `{"status": {"$in": ["active", "ready"]}}` so ready tables show `status: "ready"`
- **`tables.py`**: `GET /api/tables/{num}/order` also finds ready orders
- **`orders.py`**: `create_order` conflict check blocks on both active and ready tables (409)

### Model/schema doc updates:
- `order.py` status comment: `"active" | "ready" | "checked_out"`
- `schemas/order.py` TableStatus status: `"free" | "active" | "ready"`

---

## Task 2: Backend — Tests

**Files:** `backend/tests/integration/test_orders_api.py`, `backend/tests/integration/test_kitchen_api.py`, `backend/tests/integration/test_tables_api.py`

### test_orders_api.py (new tests):
- `test_mark_order_ready_success` — active → ready
- `test_mark_order_ready_not_found` — 404
- `test_mark_order_ready_already_ready` — 409
- `test_mark_order_ready_checked_out` — 409
- `test_checkout_active_order` — active → checked_out with total and checked_out_at
- `test_checkout_ready_order` — ready → checked_out
- `test_checkout_not_found` — 404
- `test_checkout_already_checked_out` — 409
- `test_create_order_blocked_by_ready_order` — 409

### test_kitchen_api.py (new tests):
- `test_returns_ready_orders_too`
- `test_ready_orders_sorted_with_active`

### test_tables_api.py (new tests):
- `test_ready_table_shows_ready_status`
- `test_get_table_order_for_ready_table`

---

## Task 3: Frontend — Types + Services

**Files:** `frontend/src/types/order.ts`, `frontend/src/services/kitchen.ts`, `frontend/src/services/orders.ts`

- `Order.status`: add `"ready"` → `"active" | "ready" | "checked_out"`
- `TableStatus.status`: add `"ready"` → `"free" | "active" | "ready"`
- `kitchen.ts`: add `markOrderReady(orderId)` → `POST /api/orders/{id}/ready`
- `orders.ts`: add `checkoutOrder(orderId)` → `POST /api/orders/{id}/checkout`

---

## Task 4: Frontend — Component Updates

### 4a. KitchenOrderCard (`frontend/src/components/KitchenOrderCard.tsx`)
- Add `onMarkReady: (orderId: string) => void` prop
- Active orders: show "Mark Ready" button (with loading state)
- Ready orders: green card bg (`bg-green-50 border-green-200`) + green "Ready" badge, no button

### 4b. Kitchen page (`frontend/src/app/kitchen/page.tsx`)
- Add `handleMarkReady` — calls `markOrderReady()` then re-fetches
- Pass `onMarkReady` to each card

### 4c. TableCard (`frontend/src/components/TableCard.tsx`)
- Add third visual state: ready = `bg-green-600 text-white` with "Ready" badge
- Shows item count and total (same as active)

### 4d. Tables page (`frontend/src/app/page.tsx`)
- Convert from server component to client component with 10s polling (same pattern as kitchen page)

### 4e. OrderSummary (`frontend/src/components/OrderSummary.tsx`)
- Add optional `onCheckout` and `checkingOut` props
- Show "Checkout" button when order exists, no pending items, and `onCheckout` provided

### 4f. TableOrderView (`frontend/src/components/TableOrderView.tsx`)
- Add `handleCheckout` — calls `checkoutOrder()`, clears order state on success
- Pass `onCheckout` and `checkingOut` to OrderSummary

---

## Task 5: Frontend — Tests

**Files:** Various `__tests__/` files

### KitchenOrderCard tests:
- Renders "Mark Ready" button for active orders
- Calls onMarkReady on click
- Shows "Ready" badge for ready orders
- No button for ready orders

### TableCard tests:
- Shows "Ready" badge and green styling for ready tables

### Service tests:
- `markOrderReady` calls correct endpoint
- `checkoutOrder` calls correct endpoint

### OrderSummary tests:
- Renders "Checkout" button when appropriate
- Hides when no onCheckout prop or pending items exist

### TableOrderView tests:
- Checkout button visible, calls service, clears order

---

## Verification

```bash
# Backend tests (85%+ coverage)
cd backend && .venv/bin/pytest --cov=app --cov-report=term-missing --cov-fail-under=85

# Frontend tests (80%+ coverage)
cd frontend && npx jest --coverage --coverageThreshold='{"global":{"lines":80}}'

# Manual:
# 1. Create order on Table 1 → kitchen shows it as active
# 2. Kitchen clicks "Mark Ready" → card turns green with "Ready" badge
# 3. Table grid shows Table 1 in green with "Ready" badge (within 10s)
# 4. Staff opens Table 1, adds more items → order updates, status stays ready
# 5. Staff clicks "Checkout" → order checked out, table shows as free
```
