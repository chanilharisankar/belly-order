# HappyBellyCafe — Table Order Management App

## Context
A small 10-table cafe ("happybellycafe") needs a browser-based order management system for staff. Three distinct views: **Staff** (take table orders), **Kitchen/Cook** (see active orders to prepare), and **Admin** (business stats + history). Closed orders are persisted for historical reporting. Menu is config-seeded. No authentication required. Full unit test coverage on both backend and frontend.

---

## Architecture: 3-Tier

```
belly-order/
├── frontend/          # Next.js 15 + TypeScript (port 3000)
├── backend/           # Python FastAPI (port 8000)
└── docker-compose.yml # MongoDB + backend + frontend
```

---

## Project Structure

### Backend (`backend/`)
```
backend/
├── app/
│   ├── main.py
│   ├── database.py
│   ├── config/
│   │   └── menu_seed.py
│   ├── models/
│   │   ├── menu.py
│   │   └── order.py
│   ├── schemas/
│   │   ├── menu.py
│   │   └── order.py
│   └── api/
│       ├── menu.py
│       ├── tables.py
│       ├── orders.py
│       ├── kitchen.py
│       └── admin.py
├── tests/
│   ├── conftest.py                  # shared fixtures: test app, test DB, sample data
│   ├── unit/
│   │   ├── test_order_calculations.py  # total computation, status logic
│   │   ├── test_menu_seed.py           # seed idempotency
│   │   └── test_admin_stats.py         # date-range filtering logic
│   └── integration/
│       ├── test_menu_api.py            # GET /api/menu
│       ├── test_tables_api.py          # GET /api/tables (all 10, status)
│       ├── test_orders_api.py          # create, add items, checkout, cancel
│       ├── test_kitchen_api.py         # active orders feed, sorting
│       └── test_admin_api.py           # stats + history with date filter
├── requirements.txt
├── requirements-dev.txt             # test-only deps
├── .env
├── .env.test                        # TEST_MONGODB_URI pointing to test DB
└── Dockerfile
```

### Frontend (`frontend/`)
```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── table/[id]/
│   │   │   ├── page.tsx
│   │   │   └── checkout/page.tsx
│   │   ├── kitchen/page.tsx
│   │   └── admin/page.tsx
│   ├── components/
│   │   ├── TableGrid.tsx
│   │   ├── TableCard.tsx
│   │   ├── MenuPanel.tsx
│   │   ├── MenuItem.tsx
│   │   ├── OrderSummary.tsx
│   │   ├── CheckoutView.tsx
│   │   ├── KitchenOrderCard.tsx
│   │   ├── StatsCard.tsx
│   │   └── OrderHistoryTable.tsx
│   ├── services/
│   │   ├── api.ts
│   │   ├── menu.ts
│   │   ├── orders.ts
│   │   ├── kitchen.ts
│   │   └── admin.ts
│   └── types/
│       ├── menu.ts
│       └── order.ts
├── __tests__/
│   ├── components/
│   │   ├── TableGrid.test.tsx
│   │   ├── TableCard.test.tsx
│   │   ├── MenuPanel.test.tsx
│   │   ├── MenuItem.test.tsx
│   │   ├── OrderSummary.test.tsx
│   │   ├── CheckoutView.test.tsx
│   │   ├── KitchenOrderCard.test.tsx
│   │   ├── StatsCard.test.tsx
│   │   └── OrderHistoryTable.test.tsx
│   └── services/
│       ├── menu.test.ts
│       ├── orders.test.ts
│       ├── kitchen.test.ts
│       └── admin.test.ts
├── jest.config.ts
├── jest.setup.ts
├── package.json
├── next.config.ts
└── Dockerfile
```

---

## Data Models

### MongoDB Collections

**`menu_items`** (seeded at startup):
```python
class MenuItem(Document):
    name: str
    category: str   # momos|noodles|rice|appetisers|pasta|soups|drinks|continentals
    price: float
    description: str
    available: bool = True
```

**`orders`** — active and historical, never deleted:
```python
class OrderItem(BaseModel):
    menu_item_id: str
    name: str
    price: float
    quantity: int

class Order(Document):
    table_number: int            # 1–10
    status: str                  # "active" | "checked_out"
    items: list[OrderItem]
    total: float                 # stored at checkout time
    created_at: datetime
    checked_out_at: datetime | None   # set at checkout; used for history/stats queries

    class Settings:
        name = "orders"
```

> Orders are **never deleted**. `status="checked_out"` frees the table. All closed orders remain for history and stats.

---

## Menu Seed (config/menu_seed.py)

| Category      | Items (sample)                                                          |
|---------------|-------------------------------------------------------------------------|
| Momos         | Steam Momo, Fried Momo, Jhol Momo, Tandoori Momo                       |
| Noodles       | Veg Chow Mein, Chicken Chow Mein, Hakka Noodles, Schezwan Noodles      |
| Rice          | Veg Fried Rice, Chicken Fried Rice, Plain Rice                          |
| Appetisers    | Spring Roll, Chilli Paneer, Chilli Chicken, Garlic Bread                |
| Pasta         | Penne Arrabbiata, Spaghetti Bolognese, Mac & Cheese                    |
| Soups         | Tomato Soup, Hot & Sour Soup, Lemon Coriander Soup                     |
| Drinks        | Coffee, Masala Tea, Cold Coffee, Lemonade, Mango Shake, Water           |
| Continentals  | Grilled Sandwich, Club Sandwich, Veg Burger, Chicken Burger, Margherita |

Seed runs on startup only if `menu_items` collection is empty.

---

## API Endpoints (FastAPI)

### Staff
```
GET   /api/menu
GET   /api/tables
GET   /api/tables/{num}/order
POST  /api/tables/{num}/order        { items: [{menu_item_id, quantity}] }
PUT   /api/orders/{id}/items         { items: [{menu_item_id, quantity}] }
POST  /api/orders/{id}/checkout
DELETE /api/orders/{id}
```

### Kitchen
```
GET   /api/kitchen                   Active orders sorted oldest-first
```

### Admin
```
GET   /api/admin/stats?period=today|week
      → { total_revenue, order_count, avg_order_value, top_items[] }

GET   /api/admin/history?date=YYYY-MM-DD&page=1&limit=20
      → { orders[], total_count, date_total }
```

---

## Frontend Views

### 1. Staff — `/` and `/table/[id]`
- Home: 10 table cards — free (grey) or active (green, shows item count + total)
- Order page: Left = grouped menu with category tabs + qty selectors | Right = current order + running total
- Checkout: Itemised bill → "Confirm & Clear Table" → redirect to `/`

### 2. Kitchen — `/kitchen`
- Auto-polls `/api/kitchen` every 10 seconds
- Card per active order: **Table [N]** (large), items list, elapsed time
- Sorted oldest-first. Read-only — no action buttons.

### 3. Admin — `/admin`
- Top stats cards: Today Revenue | Today Orders | Week Revenue | Week Orders
- History section: date picker → table of closed orders with time, table, summary, total
- Day total at bottom of history table

---

## Testing Strategy

### Backend — Python (pytest)

**Test deps (`requirements-dev.txt`):**
```
pytest==8.3.0
pytest-asyncio==0.24.0
pytest-cov==6.0.0
httpx==0.27.0              # AsyncClient for FastAPI endpoint tests
mongomock-motor==0.0.21    # In-memory MongoDB for fast, isolated tests
```

**`tests/conftest.py` — Shared fixtures:**
```python
@pytest.fixture
async def test_app():
    # Override Beanie init to use mongomock-motor
    # Returns AsyncClient(app=app) for endpoint tests

@pytest.fixture
async def sample_menu_items():
    # Insert 3-4 MenuItem documents into test DB

@pytest.fixture
async def active_order(sample_menu_items):
    # Insert a status="active" Order for table 1

@pytest.fixture
async def checked_out_order(sample_menu_items):
    # Insert a status="checked_out" Order with checked_out_at=today
```

**Unit tests (`tests/unit/`):**

`test_order_calculations.py`:
- `test_total_is_sum_of_item_price_times_quantity`
- `test_total_rounds_to_two_decimal_places`
- `test_adding_existing_item_increments_quantity`
- `test_adding_new_item_appends_to_list`

`test_menu_seed.py`:
- `test_seed_inserts_items_when_collection_empty`
- `test_seed_is_idempotent_when_run_twice`
- `test_all_8_categories_are_seeded`

`test_admin_stats.py`:
- `test_today_filter_uses_midnight_to_now`
- `test_week_filter_uses_last_7_days`
- `test_top_items_sorted_by_quantity_desc`

**Integration tests (`tests/integration/`):**

`test_orders_api.py` — most thorough:
- `test_create_order_for_free_table` → 201
- `test_create_order_for_already_active_table` → 409
- `test_add_items_to_active_order` → 200, items merged
- `test_add_items_to_nonexistent_order` → 404
- `test_checkout_computes_and_stores_total` → 200
- `test_checkout_sets_checked_out_at` → checked_out_at not None
- `test_checkout_frees_table` → table no longer active after checkout
- `test_cancel_active_order` → 200, table freed
- `test_cancel_nonexistent_order` → 404

`test_tables_api.py`:
- `test_returns_all_10_tables`
- `test_active_table_shows_correct_status`
- `test_free_table_shows_no_order`

`test_kitchen_api.py`:
- `test_returns_only_active_orders`
- `test_orders_sorted_oldest_first`
- `test_checked_out_orders_not_shown`

`test_admin_api.py`:
- `test_today_stats_counts_only_todays_checkouts`
- `test_week_stats_aggregates_last_7_days`
- `test_history_filtered_by_date`
- `test_history_pagination`
- `test_history_date_total_is_sum_of_day_orders`

**Coverage target: 85%+**
```bash
pytest --cov=app --cov-report=term-missing --cov-fail-under=85
```

---

### Frontend — TypeScript (Jest + React Testing Library)

**Test deps (added to `package.json` devDependencies):**
```
jest, jest-environment-jsdom
@testing-library/react, @testing-library/user-event, @testing-library/jest-dom
msw@2                    # Mock Service Worker — intercepts fetch calls in tests
ts-jest
```

**`jest.setup.ts`:**
```typescript
import '@testing-library/jest-dom';
// Start MSW server for API mocking across all tests
```

**Component tests (`__tests__/components/`):**

`TableCard.test.tsx`:
- renders table number
- shows "Free" badge when no active order
- shows green badge + item count + total when active
- calls onClick when clicked

`TableGrid.test.tsx`:
- renders exactly 10 table cards
- passes correct table data to each card

`MenuItem.test.tsx`:
- renders name, category, price
- clicking `+` increments quantity
- clicking `-` decrements (min 0)
- shows quantity badge when qty > 0

`MenuPanel.test.tsx`:
- renders category tabs (8 tabs)
- clicking a tab filters items to that category
- items with qty > 0 carry over when switching tabs

`OrderSummary.test.tsx`:
- renders each ordered item with qty × price
- shows correct running total
- "Add to Order" disabled when nothing selected
- "Add to Order" enabled when items selected

`CheckoutView.test.tsx`:
- renders itemised bill (name, qty, subtotal per line)
- shows correct grand total
- "Confirm & Clear Table" calls checkout service

`KitchenOrderCard.test.tsx`:
- renders table number prominently
- lists all items with quantities
- shows elapsed time string (e.g. "5 min ago")

`StatsCard.test.tsx`:
- renders label and value
- formats currency with ₹ symbol
- renders order count as integer

`OrderHistoryTable.test.tsx`:
- renders table rows for each order
- shows day total at bottom
- shows empty state message when no orders

**Service tests (`__tests__/services/`)** — use MSW to intercept fetch:

`orders.test.ts`:
- `getTableOrder` returns order on 200, null on 404
- `createOrder` posts correct payload, returns created order
- `addItems` puts correct payload to correct URL
- `checkoutOrder` posts to checkout endpoint
- handles network errors gracefully

`menu.test.ts`:
- `getMenu` returns items grouped by category
- handles empty menu response

`kitchen.test.ts`:
- `getKitchenOrders` returns sorted active orders

`admin.test.ts`:
- `getStats` with period=today passes correct query param
- `getHistory` with date passes correct query param
- `getHistory` pagination params are forwarded

**Coverage target: 80%+**
```bash
npx jest --coverage --coverageThreshold='{"global":{"lines":80}}'
```

---

## Tech Stack & Dependencies

**Backend (`requirements.txt`):**
```
fastapi==0.115.0
uvicorn[standard]==0.32.0
beanie==1.27.0
motor==3.6.0
pydantic==2.10.0
python-dotenv==1.0.1
```

**Backend dev (`requirements-dev.txt`):**
```
pytest==8.3.0
pytest-asyncio==0.24.0
pytest-cov==6.0.0
httpx==0.27.0
mongomock-motor==0.0.21
```

**Frontend:**
```
next@15, react@19, typescript@5, tailwindcss@3
jest, jest-environment-jsdom, ts-jest
@testing-library/react, @testing-library/user-event, @testing-library/jest-dom
msw@2
```

**`docker-compose.yml`:**
- `mongo` — MongoDB 7, port 27017, named volume
- `backend` — FastAPI port 8000, depends on mongo
- `frontend` — Next.js port 3000, proxies `/api/*` → backend

---

## Implementation Order

1. `docker-compose.yml` + `backend/.env` + `backend/.env.test`
2. Backend: models, menu seed, database init
3. Backend: all API endpoints (menu, tables, orders, kitchen, admin)
4. Backend: `conftest.py` + unit tests
5. Backend: integration tests
6. Backend: Dockerfile
7. Frontend: types + services layer + MSW handlers
8. Frontend: shared layout (nav bar: Tables | Kitchen | Admin)
9. Frontend: all components + pages
10. Frontend: component tests
11. Frontend: service tests
12. Frontend: Dockerfile + `next.config.ts` (API proxy)

---

## Verification

**Tests:**
```bash
# Backend
cd backend && pytest --cov=app --cov-report=term-missing

# Frontend
cd frontend && npx jest --coverage
```

**Manual E2E:**
1. `docker compose up --build`
2. Staff flow: `http://localhost:3000` → take order on Table 3 → add items → checkout
3. Kitchen flow: `http://localhost:3000/kitchen` → see Table 3 order, auto-refresh
4. Admin flow: `http://localhost:3000/admin` → stats update after checkout → history shows today's order
5. API docs: `http://localhost:8000/docs`
