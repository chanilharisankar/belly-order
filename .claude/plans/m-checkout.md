# M3 — Checkout & Cancel

**Goal:** Staff can checkout an order (itemised bill, confirm, clear table) or cancel it.

**Depends on:** M2 (staff ordering)

---

## Tasks

### 1. Backend — Checkout & Cancel Endpoints
- [ ] Implement `POST /api/orders/{id}/checkout` in `backend/app/api/orders.py`:
  - Compute total (sum of item price x quantity, rounded to 2 decimal places)
  - Set `status="checked_out"`, `total`, `checked_out_at=now`
  - Return the completed order
- [ ] Implement `DELETE /api/orders/{id}`:
  - Only active orders can be cancelled
  - Removes the order (or marks as cancelled — design decision)
  - Returns 200 or 404

### 2. Backend — Tests
- [ ] `tests/conftest.py` — add `checked_out_order` fixture
- [ ] `tests/integration/test_orders_api.py` (remaining tests):
  - `test_checkout_computes_and_stores_total` → 200
  - `test_checkout_sets_checked_out_at` → not None
  - `test_checkout_frees_table` → table no longer active
  - `test_cancel_active_order` → 200, table freed
  - `test_cancel_nonexistent_order` → 404

### 3. Frontend — Checkout Service & Components
- [ ] Add `checkoutOrder()` and `cancelOrder()` to `frontend/src/services/orders.ts`
- [ ] Create `frontend/src/components/CheckoutView.tsx`:
  - Itemised bill (name, qty, subtotal per line)
  - Grand total with ₹ symbol
  - "Confirm & Clear Table" button → calls checkout → redirects to `/`
- [ ] Implement `frontend/src/app/table/[id]/checkout/page.tsx` — renders CheckoutView
- [ ] Add "Checkout" and "Cancel" buttons to the order page (`/table/[id]`)

### 4. Frontend — Tests
- [ ] `__tests__/components/CheckoutView.test.tsx`:
  - Renders itemised bill with correct subtotals
  - Shows correct grand total
  - "Confirm & Clear Table" calls checkout service
- [ ] Update `__tests__/services/orders.test.ts`:
  - `checkoutOrder` posts to correct endpoint
  - `cancelOrder` deletes correct endpoint
  - Handles network errors

## Verification

```bash
cd backend && pytest --cov=app --cov-report=term-missing -v
cd frontend && npx jest --verbose

# Manual: create order on Table 3 → add items → checkout → table turns grey → order gone from active
```

## Commit
```
feat: checkout with itemised bill and cancel order support
```
