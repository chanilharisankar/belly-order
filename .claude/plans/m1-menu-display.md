# M1 — Menu Display

**Goal:** Menu items seeded in DB, served via API, displayed in frontend with category tabs.

**Depends on:** M0 (project skeleton)

---

## Tasks

### 1. Backend — Menu Model & Seed
- [ ] Implement `backend/app/models/menu.py` — `MenuItem` Beanie document (name, category, price, description, available)
- [ ] Implement `backend/app/schemas/menu.py` — `MenuItemResponse` Pydantic schema
- [ ] Create `backend/app/config/menu_seed.py` — seed all 8 categories (momos, noodles, rice, appetisers, pasta, soups, drinks, continentals) only if collection is empty
- [ ] Wire seed into app startup in `main.py`
- [ ] Register `MenuItem` in `database.py`

### 2. Backend — Menu API
- [ ] Implement `GET /api/menu` in `backend/app/api/menu.py` — returns all available menu items
- [ ] Register menu router in `main.py`

### 3. Backend — Tests
- [ ] `tests/conftest.py` — set up mongomock-motor fixtures, test app with AsyncClient
- [ ] `tests/unit/test_menu_seed.py`:
  - `test_seed_inserts_items_when_collection_empty`
  - `test_seed_is_idempotent_when_run_twice`
  - `test_all_8_categories_are_seeded`
- [ ] `tests/integration/test_menu_api.py`:
  - `test_get_menu_returns_all_items`
  - `test_menu_items_have_required_fields`

### 4. Frontend — Types & Service
- [ ] Implement `frontend/src/types/menu.ts` — `MenuItem` type (id, name, category, price, description, available)
- [ ] Implement `frontend/src/services/api.ts` — base URL config, fetch wrapper
- [ ] Implement `frontend/src/services/menu.ts` — `getMenu()` function

### 5. Frontend — Components
- [ ] Create `frontend/src/components/MenuItem.tsx` — renders name, price, description, `+`/`-` qty buttons
- [ ] Create `frontend/src/components/MenuPanel.tsx` — category tabs (8 tabs), filters items by selected category

### 6. Frontend — Tests
- [ ] `__tests__/services/menu.test.ts` — MSW handler for `GET /api/menu`, test `getMenu()` returns grouped items
- [ ] `__tests__/components/MenuItem.test.tsx` — renders name/price, qty increment/decrement
- [ ] `__tests__/components/MenuPanel.test.tsx` — renders 8 tabs, tab click filters items

## Verification

```bash
# Backend
cd backend && pytest --cov=app --cov-report=term-missing -v

# Frontend
cd frontend && npx jest --verbose

# Manual: menu loads on http://localhost:3000/table/1 with category tabs
```

## Commit
```
feat: menu display with seed, API, category tabs, and tests
```
