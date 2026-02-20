# M2 — Menu Management UI

**Goal:** Admin can view all menu items, add new ones, and edit existing ones via a web form. Changes persist to MongoDB and are immediately reflected in the UI.

**Depends on:** M1 (menu model, schemas, GET/POST /api/menu)

---

## Context

M1 built the read-only menu display for the staff table view. M2 extends this by giving the Admin page a full CRUD interface for the menu — so the cafe owner can add items and update prices/descriptions without touching the DB directly. The admin page is currently a stub at `/admin`.

---

## Tasks

### 1. Backend — New Endpoints

Add two new endpoints to `backend/app/api/menu.py`:

- `GET /api/menu/all` — returns **all** menu items (including `available=False`), no filter. Used by admin view.
- `PUT /api/menu/{id}` — update a menu item by ID. Accepts `MenuItemCreate` payload, returns `MenuItemResponse`. Returns 404 if not found.

**Note:** `GET /api/menu/all` must be declared **before** any parameterised routes to avoid path ambiguity (same rule as `/bulk`).

Existing `GET /api/menu` stays unchanged (staff view, available-only).

---

### 2. Backend — Schemas

Add `MenuItemUpdate` schema to `backend/app/schemas/menu.py`:

```python
class MenuItemUpdate(BaseModel):
    name: str
    category: MenuCategory
    price: float = Field(gt=0)
    description: str
    available: bool
```

(All fields required — no partial updates for simplicity.)

---

### 3. Backend — Tests

Add to `tests/integration/test_menu_api.py`:

- `test_get_all_menu_returns_unavailable_items` — POST an unavailable item, GET /api/menu/all, assert it appears
- `test_get_all_menu_returns_all_items` — POST available + unavailable, assert both returned
- `test_update_menu_item_returns_200`
- `test_update_menu_item_persists_changes`
- `test_update_nonexistent_item_returns_404`
- `test_update_invalid_category_returns_422`

---

### 4. Frontend — Services

Update `frontend/src/services/menu.ts`:

- `getAllMenu(): Promise<MenuItem[]>` — calls `GET /api/menu/all`
- `updateMenuItem(id: string, data: MenuItemFormData): Promise<MenuItem>` — calls `PUT /api/menu/{id}`
- `createMenuItem(data: MenuItemFormData): Promise<MenuItem>` — calls `POST /api/menu`

Add `MenuItemFormData` type to `frontend/src/types/menu.ts`:

```ts
export interface MenuItemFormData {
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  available: boolean;
}
```

---

### 5. Frontend — Components

**`MenuItemRow.tsx`** — A single row in the admin menu table showing name, category, price, available status, and an "Edit" button.

**`MenuItemForm.tsx`** — A form (`"use client"`) with fields for all 5 properties:
- Text inputs for name, description
- Select for category (8 options)
- Number input for price (₹)
- Checkbox for available
- Submit button ("Save") and Cancel button
- Accepts `item?: MenuItem` (if provided = edit mode, else = create mode)
- Calls `onSave(data)` and `onCancel()` callbacks

**`MenuAdminPanel.tsx`** — Client component that:
- Renders a table of all items using `MenuItemRow`
- Has an "Add Item" button that shows the create form
- Clicking "Edit" on a row shows the edit form inline (or replaces row with form)
- On save: calls the service, updates local state, hides form
- Shows a success/error message after save

---

### 6. Frontend — Admin Page

Update `frontend/src/app/admin/page.tsx`:

- Server component: calls `getAllMenu()` to fetch all items server-side
- Renders `<MenuAdminPanel items={items} />`

---

### 7. Frontend — Tests

- `src/__tests__/services/menu.test.ts` — add tests for `getAllMenu`, `updateMenuItem`, `createMenuItem` (mock fetch)
- `src/__tests__/components/MenuItemForm.test.tsx` — renders fields, shows existing data in edit mode, calls onSave with correct data, calls onCancel
- `src/__tests__/components/MenuAdminPanel.test.tsx` — shows all items including unavailable, edit form appears on click, save calls service, new item form appears on "Add Item"

---

## File Changes Summary

| File | Action |
|------|--------|
| `backend/app/schemas/menu.py` | Add `MenuItemUpdate` |
| `backend/app/api/menu.py` | Add `GET /api/menu/all`, `PUT /api/menu/{id}` |
| `backend/tests/integration/test_menu_api.py` | Add 6 tests |
| `frontend/src/types/menu.ts` | Add `MenuItemFormData` |
| `frontend/src/services/menu.ts` | Add `getAllMenu`, `updateMenuItem`, `createMenuItem` |
| `frontend/src/components/MenuItemRow.tsx` | New |
| `frontend/src/components/MenuItemForm.tsx` | New |
| `frontend/src/components/MenuAdminPanel.tsx` | New |
| `frontend/src/app/admin/page.tsx` | Replace stub |

---

## Verification

```bash
# Backend
cd backend && .venv/bin/pytest --cov=app --cov-fail-under=85 -v

# Frontend
cd frontend && npx jest --coverage --coverageThreshold='{"global":{"lines":80}}'

# Manual
# docker compose up --build
# Navigate to http://localhost:3000/admin
# Expect: table of all menu items, edit form on click, save persists to DB
# Navigate to http://localhost:3000/table/1 — confirm staff view unaffected
```

---

## Commits

```
feat(m2): GET /api/menu/all and PUT /api/menu/{id} with tests
feat(m2): getAllMenu, updateMenuItem, createMenuItem services
feat(m2): MenuItemForm and MenuAdminPanel components with tests
feat(m2): wire MenuAdminPanel into admin page
```
