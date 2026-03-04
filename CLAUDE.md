# HappyBellyCafe — Table Order Management App

A browser-based order management system for a 10-table cafe. Three views: **Staff** (take orders), **Kitchen** (see active orders), **Admin** (stats + history). No authentication required.

---

## Architecture

```
belly-order/
├── frontend/          # Next.js 15 + TypeScript (port 3000)
├── backend/           # Python FastAPI (port 8000)
└── docker-compose.yml # MongoDB + backend + frontend
```

---

## Tech Stack

**Backend:**
- Python FastAPI 0.115, Uvicorn
- Beanie 1.27 (ODM) + Motor 3.6 (async MongoDB driver)
- MongoDB 7 via Docker
- Pydantic 2.10, python-dotenv

**Frontend:**
- Next.js 15, React 19, TypeScript 5
- Tailwind CSS 3

**Testing:**
- Backend: pytest, pytest-asyncio, httpx, mongomock-motor
- Frontend: Jest, React Testing Library, MSW 2 (Mock Service Worker)

---

## Running the App

```bash
# Full stack
docker compose up --build

# Backend only (dev)
cd backend && uvicorn app.main:app --reload --port 8000

# Frontend only (dev)
cd frontend && npm run dev
```

URLs:
- Staff: http://localhost:3000
- Kitchen: http://localhost:3000/kitchen
- Admin: http://localhost:3000/admin
- API docs: http://localhost:8000/docs

---

## Running Tests

```bash
# Backend (85%+ coverage required)
cd backend && pytest --cov=app --cov-report=term-missing --cov-fail-under=85

# Frontend (80%+ coverage required)
cd frontend && npx jest --coverage --coverageThreshold='{"global":{"lines":80}}'
```

---

## Data Models

### MongoDB Collections

**`menu_items`** — seeded at startup if empty:
```python
class MenuItem(Document):
    name: str
    category: str   # momos|noodles|rice|appetisers|pasta|soups|drinks|continentals
    price: float
    description: str
    available: bool = True
```

**`orders`** — never deleted; closed orders kept for history/stats:
```python
class Order(Document):
    table_number: int            # 1–10
    status: str                  # "active" | "checked_out"
    items: list[OrderItem]
    total: float                 # stored at checkout time
    created_at: datetime
    checked_out_at: datetime | None

class OrderItem(BaseModel):
    menu_item_id: str
    name: str
    price: float
    quantity: int
```

---

## API Endpoints

### Staff
```
GET    /api/menu
GET    /api/tables
GET    /api/tables/{num}/order
POST   /api/tables/{num}/order        { items: [{menu_item_id, quantity}] }
PUT    /api/orders/{id}/items         { items: [{menu_item_id, quantity}] }
POST   /api/orders/{id}/checkout
DELETE /api/orders/{id}
```

### Kitchen
```
GET    /api/kitchen        # Active orders sorted oldest-first
```

### Admin
```
GET    /api/admin/stats?period=today|week
       → { total_revenue, order_count, avg_order_value, top_items[] }

GET    /api/admin/history?date=YYYY-MM-DD&page=1&limit=20
       → { orders[], total_count, date_total }
```

---

## Workflow

- **Each feature implementation must use a git worktree** — create a feature branch (e.g., `feat/m4-staff-order-update`) in a worktree so changes are isolated and reviewable as a distinct unit of work. Commit all work on that branch before merging.

---

## Key Conventions

### Backend
- Use Beanie documents for MongoDB models; Pydantic schemas for request/response bodies
- Menu seed runs on startup only when `menu_items` collection is empty (idempotent)
- Orders are **never deleted** — checkout sets `status="checked_out"` and `checked_out_at`
- 409 when creating an order on a table that already has an active order
- Use `mongomock-motor` for all backend tests (no real DB needed)
- Test fixtures live in `tests/conftest.py`; use `pytest-asyncio` for async tests
- Use api-designer agent while designing and writing backend apis

### Frontend
- Services layer (`src/services/`) handles all fetch calls — components never call fetch directly
- Kitchen view polls `/api/kitchen` every 10 seconds
- Currency displayed with ₹ symbol
- MSW intercepts all fetch calls in tests — no real API calls in tests
- Component tests use `@testing-library/react`; service tests use MSW handlers

---

## Implementation Order

1. `docker-compose.yml` + `backend/.env` + `backend/.env.test`
2. Backend: models, menu seed, database init
3. Backend: all API endpoints (menu, tables, orders, kitchen, admin)
4. Backend: `conftest.py` + unit tests + integration tests
5. Backend: Dockerfile
6. Frontend: types + services layer + MSW handlers
7. Frontend: shared layout (nav: Tables | Kitchen | Admin)
8. Frontend: all components + pages
9. Frontend: component tests + service tests
10. Frontend: Dockerfile + `next.config.ts` (proxy `/api/*` → backend:8000)

---

## Environment Files

**`backend/.env`:**
```
MONGODB_URI=mongodb://mongo:27017/happybellycafe
```

**`backend/.env.test`:**
```
TEST_MONGODB_URI=mongodb://localhost:27017/happybellycafe_test
```
