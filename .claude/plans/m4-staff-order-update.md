# Plan: Update Order — +/- Quantity Controls

## Context

Staff need to adjust item quantities (increment/decrement) both before submitting an order ("Add to Order") and after items are already on an active order (before checkout). Currently, the only way to increase quantity is clicking a menu item again, and there's no way to decrease quantity at all.

---

## 1. Backend Changes

### 1a. New endpoint: `PUT /api/orders/{order_id}/items/{menu_item_id}` — Update item quantity

**File:** `backend/app/api/orders.py`

- Accepts `{ quantity: int }` body
- If `quantity > 0`: set item quantity to that value
- If `quantity == 0`: remove the item from the order
- If order has no items left after removal: delete the order document (it's an active order with no items, not useful for history).
- Returns updated `OrderResponse`, or 204 if order was deleted
- 404 if order or item not found

### 1b. New schema

**File:** `backend/app/schemas/order.py`

- Add `UpdateItemQuantityRequest(BaseModel)` with `quantity: int` (min 0)

### 1c. Tests

**File:** `backend/tests/integration/test_orders_api.py`

- `test_update_item_quantity_increase` — set quantity to 5, verify response
- `test_update_item_quantity_decrease` — set quantity to 1, verify
- `test_update_item_quantity_zero_removes_item` — set to 0, item gone from response
- `test_update_item_quantity_zero_last_item_deletes_order` — removing last item returns 204
- `test_update_item_quantity_order_not_found` — 404
- `test_update_item_quantity_item_not_in_order` — 404

**File:** `backend/tests/unit/test_order_calculations.py`

- Test that compute_total reflects updated quantities

---

## 2. Frontend Changes

### 2a. New service function

**File:** `frontend/src/services/orders.ts`

- `updateItemQuantity(orderId: string, menuItemId: string, quantity: number): Promise<Order | null>`
  - `PUT /api/orders/{orderId}/items/{menuItemId}` with `{ quantity }`
  - Returns `Order` on 200, `null` on 204 (order deleted)

### 2b. OrderSummary — add +/- buttons

**File:** `frontend/src/components/OrderSummary.tsx`

**For pending items** (italic section):
- Add `-` and `+` buttons flanking quantity display: `[-] 2 [+]`
- `-` decrements quantity; if quantity reaches 0, remove item from pending
- `+` increments quantity
- New callbacks: `onPendingIncrement(menuItemId)`, `onPendingDecrement(menuItemId)`

**For existing/submitted items** (non-italic section):
- Same `[-] quantity [+]` controls
- New callbacks: `onItemIncrement(menuItemId)`, `onItemDecrement(menuItemId)`
- While saving (API call in progress), disable buttons

### 2c. TableOrderView — wire up handlers

**File:** `frontend/src/components/TableOrderView.tsx`

**Pending item handlers** (pure state updates, no API):
- `incrementPending(menuItemId)` — find item, quantity += 1
- `decrementPending(menuItemId)` — find item, quantity -= 1; if 0, remove from array

**Existing item handlers** (API calls):
- `incrementItem(menuItemId)` — call `updateItemQuantity(orderId, menuItemId, currentQty + 1)`, update order state
- `decrementItem(menuItemId)` — if qty > 1: call with currentQty - 1; if qty == 1: call with 0 (removes item). If response is null (order deleted), set order to null.

### 2d. Tests

**File:** `frontend/src/__tests__/services/orders.test.ts`
- Test `updateItemQuantity` service function (200 and 204 responses)

**File:** `frontend/src/__tests__/components/OrderSummary.test.tsx`
- +/- buttons render for pending items
- +/- buttons render for existing items
- Clicking + on pending calls `onPendingIncrement`
- Clicking - on pending calls `onPendingDecrement`
- Clicking + on existing calls `onItemIncrement`
- Clicking - on existing calls `onItemDecrement`

---

## 3. UI Layout for +/- Controls

Each item row changes from:

```
Momos × 2                  ₹200
```

To:

```
Momos     [-] 2 [+]        ₹200
```

- Buttons are small (inline, compact), styled subtly
- `-` and `+` are `button` elements with `aria-label` for accessibility

---

## Key Files to Modify

| File | Change |
|------|--------|
| `backend/app/api/orders.py` | New `PUT /{order_id}/items/{menu_item_id}` endpoint |
| `backend/app/schemas/order.py` | New `UpdateItemQuantityRequest` schema |
| `backend/tests/integration/test_orders_api.py` | Tests for new endpoint |
| `frontend/src/services/orders.ts` | New `updateItemQuantity()` function |
| `frontend/src/components/OrderSummary.tsx` | Add +/- buttons, new callback props |
| `frontend/src/components/TableOrderView.tsx` | Wire increment/decrement handlers |
| `frontend/src/__tests__/services/orders.test.ts` | Test new service function |
| `frontend/src/__tests__/components/OrderSummary.test.tsx` | Test +/- button interactions |

---

## Verification

1. **Backend tests:** `cd backend && pytest --cov=app --cov-report=term-missing --cov-fail-under=85`
2. **Frontend tests:** `cd frontend && npx jest --coverage`
3. **Manual testing:**
   - Create order on a table, verify +/- on pending items works (no API calls, just UI)
   - Submit order, verify +/- on submitted items calls API and updates
   - Decrement submitted item to 0 — item removed
   - Remove last submitted item — order deleted, back to "free" state
