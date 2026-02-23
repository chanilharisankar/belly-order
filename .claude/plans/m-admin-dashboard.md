# M5 — Admin Dashboard

**Goal:** Admin sees revenue stats (today/week), top items, and order history with date filtering.

**Depends on:** M4 (kitchen view)

---

## Tasks

### 1. Backend — Admin API
- [ ] Implement `GET /api/admin/stats?period=today|week` in `backend/app/api/admin.py`:
  - `today` — filter `checked_out_at` from midnight to now
  - `week` — filter `checked_out_at` from 7 days ago to now
  - Return `{ total_revenue, order_count, avg_order_value, top_items[] }`
  - `top_items` — aggregation pipeline: `$match` → `$unwind` items → `$group` by item name → `$sort` by quantity desc → `$limit 5`
- [ ] Implement `GET /api/admin/history?date=YYYY-MM-DD&page=1&limit=20`:
  - Filter checked-out orders by date
  - Paginate with `page` and `limit`
  - Return `{ orders[], total_count, date_total }`
  - `date_total` = sum of all order totals for that date
- [ ] Register admin router in `main.py`

### 2. Backend — Tests
- [ ] `tests/unit/test_admin_stats.py`:
  - `test_today_filter_uses_midnight_to_now`
  - `test_week_filter_uses_last_7_days`
  - `test_top_items_sorted_by_quantity_desc`
- [ ] `tests/integration/test_admin_api.py`:
  - `test_today_stats_counts_only_todays_checkouts`
  - `test_week_stats_aggregates_last_7_days`
  - `test_history_filtered_by_date`
  - `test_history_pagination`
  - `test_history_date_total_is_sum_of_day_orders`

### 3. Frontend — Admin Service & Components
- [ ] Implement `frontend/src/services/admin.ts` — `getStats(period)`, `getHistory(date, page, limit)`
- [ ] Create `frontend/src/components/StatsCard.tsx`:
  - Renders label and value
  - Formats currency with ₹ symbol
  - Renders order count as integer
- [ ] Create `frontend/src/components/OrderHistoryTable.tsx`:
  - Table rows for each order (time, table, item summary, total)
  - Day total at bottom
  - Empty state message when no orders
- [ ] Implement `frontend/src/app/admin/page.tsx`:
  - Top: 4 StatsCards — Today Revenue, Today Orders, Week Revenue, Week Orders
  - Bottom: date picker → OrderHistoryTable
  - Day total below the table

### 4. Frontend — Tests
- [ ] `__tests__/services/admin.test.ts`:
  - `getStats` with period=today passes correct query param
  - `getHistory` with date passes correct query param
  - `getHistory` pagination params are forwarded
- [ ] `__tests__/components/StatsCard.test.tsx`:
  - Renders label and value
  - Formats currency with ₹
  - Renders count as integer
- [ ] `__tests__/components/OrderHistoryTable.test.tsx`:
  - Renders rows for each order
  - Shows day total at bottom
  - Shows empty state

## Verification

```bash
cd backend && pytest --cov=app --cov-report=term-missing --cov-fail-under=85 -v
cd frontend && npx jest --coverage

# Manual:
# 1. Create and checkout a few orders
# 2. Open /admin — stats cards show today's revenue + count
# 3. Pick today's date — history table shows checkout orders with day total
```

## Commit
```
feat: admin dashboard with revenue stats, top items, and order history
```
