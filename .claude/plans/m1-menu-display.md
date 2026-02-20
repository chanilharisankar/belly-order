# M1 — Menu Display

**Goal:** Menu items managed via REST API, served via `GET /api/menu`, displayed in frontend with category tabs. No hardcoded seed — menu data is posted through the API.

**Depends on:** M0 (project skeleton)

---

## Tasks

### 1. Backend — Menu Model & Schemas
- [ ] Implement `backend/app/models/menu.py` — `MenuItem` Beanie document (name, category, price, description, available)
- [ ] Implement `backend/app/schemas/menu.py` — `MenuItemCreate` and `MenuItemResponse` Pydantic schemas
  - `MenuItemCreate`: name, category (validated literal), price (gt=0), description, available=True
  - `MenuItemResponse`: id, name, category, price, description, available
- [ ] Register `MenuItem` in `main.py` lifespan via `init_db`

### 2. Backend — Menu API
- [ ] Implement `backend/app/api/menu.py`:
  - `GET /api/menu` — returns all available menu items
  - `POST /api/menu` — creates a single menu item, returns 201
  - `POST /api/menu/bulk` — bulk creates multiple menu items, returns 201
- [ ] Register menu router in `main.py` with prefix `/api/menu`
- [ ] Add lifespan context manager to `main.py` (replaces deprecated `on_event`)

### 3. Backend — Tests
- [ ] `tests/conftest.py` — mongomock-motor fixtures + patch `init_db` in lifespan:
  - `test_db` fixture: `AsyncMongoMockClient` + `init_beanie`
  - `http_client` fixture: `AsyncClient(ASGITransport)` with `patch("app.main.init_db", AsyncMock)`
- [ ] `tests/unit/test_menu_model.py`:
  - `test_valid_payload_passes`
  - `test_missing_name_raises`
  - `test_invalid_category_raises`
  - `test_price_must_be_positive`
  - `test_response_has_id_field`
- [ ] `tests/integration/test_menu_api.py`:
  - `test_get_menu_empty_returns_empty_list`
  - `test_get_menu_returns_only_available_items`
  - `test_get_menu_item_shape`
  - `test_create_returns_201`
  - `test_created_item_has_correct_fields`
  - `test_invalid_category_returns_422`
  - `test_missing_name_returns_422`
  - `test_bulk_create_returns_201`
  - `test_bulk_create_returns_all_items`
  - `test_bulk_empty_list_returns_empty`
  - `test_bulk_invalid_item_returns_422`

### 4. Frontend — Types & Service
- [ ] Implement `frontend/src/types/menu.ts` — `MenuCategory` literal union + `MenuItem` interface
- [ ] Implement `frontend/src/services/api.ts` — `apiFetch<T>` wrapper (throws on non-ok response)
- [ ] Implement `frontend/src/services/menu.ts` — `getMenu()` using `apiFetch`

### 5. Frontend — Components
- [ ] Create `frontend/src/components/MenuItemCard.tsx` — renders name, price (₹), description
- [ ] Create `frontend/src/components/MenuPanel.tsx` — 8 category tabs (`"use client"`), filters items by selected tab, shows "No items" when empty
- [ ] Update `frontend/src/app/table/[id]/page.tsx` — call `getMenu()`, render `<MenuPanel items={items} />`

### 6. Frontend — Tests
- [ ] `src/__tests__/services/menu.test.ts` — MSW handler for `GET /api/menu`, tests `getMenu()` success/empty/error
- [ ] `src/__tests__/components/MenuItem.test.tsx` — renders name, price with ₹, description
- [ ] `src/__tests__/components/MenuPanel.test.tsx` — renders 8 tabs, initial tab shows correct items, tab click filters, empty category shows message
- [ ] Update `frontend/jest.config.ts` — add `collectCoverageFrom` to exclude `src/app/**/*.tsx` (server components)

## Verification

```bash
# Backend (85%+ coverage required)
cd backend && pytest --cov=app --cov-report=term-missing --cov-fail-under=85 -v

# Frontend (80%+ coverage required)
cd frontend && npx jest --coverage --coverageThreshold='{"global":{"lines":80}}'

# Manual: docker compose up --build, navigate to http://localhost:3000/table/1
# Expect: 8 category tabs, menu items render per tab (populated via POST /api/menu/bulk)
```

## Commits
```
feat(m1): MenuItem model and schemas with unit tests
feat(m1): menu API endpoints (GET, POST, bulk POST) with integration tests
feat(m1): MenuItem type, api fetch wrapper, menu service with MSW tests
feat(m1): MenuItemCard and MenuPanel components with tests
feat(m1): wire MenuPanel into table page, finalize coverage config
```

## Notes
- **No seed file** — use `POST /api/menu/bulk` to load initial menu data
- Valid categories: `momos | noodles | rice | appetisers | pasta | soups | drinks | continentals`
- Lifespan patching: `patch("app.main.init_db", AsyncMock)` in `http_client` fixture prevents real DB connections in tests
- `POST /bulk` route must be declared before `POST ""` in the router to avoid path ambiguity
