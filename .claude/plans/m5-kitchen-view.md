# M4 — Kitchen View

**Goal:** Kitchen staff see all active orders in real-time, sorted oldest-first, auto-refreshing.

**Depends on:** M3 (checkout)

---

## Tasks

### 1. Backend — Kitchen API
- [ ] Implement `GET /api/kitchen` in `backend/app/api/kitchen.py`:
  - Returns all orders with `status="active"`
  - Sorted by `created_at` ascending (oldest first)
  - Include table number, items list, created_at
- [ ] Register kitchen router in `main.py`

### 2. Backend — Tests
- [ ] `tests/integration/test_kitchen_api.py`:
  - `test_returns_only_active_orders`
  - `test_orders_sorted_oldest_first`
  - `test_checked_out_orders_not_shown`

### 3. Frontend — Kitchen Service & Components
- [ ] Implement `frontend/src/services/kitchen.ts` — `getKitchenOrders()` function
- [ ] Create `frontend/src/components/KitchenOrderCard.tsx`:
  - Table number displayed prominently
  - Items list with quantities
  - Elapsed time (e.g. "5 min ago")
- [ ] Implement `frontend/src/app/kitchen/page.tsx`:
  - Renders KitchenOrderCard for each active order
  - Auto-polls `getKitchenOrders()` every 20 seconds
  - Read-only — no action buttons
  - Shows empty state when no active orders

### 4. Frontend — Tests
- [ ] `__tests__/services/kitchen.test.ts` — MSW handler, returns sorted active orders
- [ ] `__tests__/components/KitchenOrderCard.test.tsx`:
  - Renders table number prominently
  - Lists all items with quantities
  - Shows elapsed time string

## Verification

```bash
cd backend && pytest --cov=app --cov-report=term-missing -v
cd frontend && npx jest --verbose

# Manual:
# 1. Create orders on Table 1 and Table 5
# 2. Open /kitchen — both orders visible, Table 1 first (older)
# 3. Checkout Table 1 — kitchen auto-refreshes, Table 1 disappears after ≤10s
```

## Commit
```
feat: kitchen view with active orders, auto-polling, and elapsed time
```
