# M7 — Keycloak Authentication & Role-Based Authorization

## Context

All pages and API endpoints are currently public. This milestone adds Keycloak-based OIDC authentication and role-based access control so that each staff type only sees what they need.

**Authentication** = "Who are you?" — verifying identity via Keycloak login (username/password → JWT token).
**Authorization** = "What can you do?" — checking the user's role in the JWT to allow/deny access to specific pages and API endpoints.

**Flow:** Browser → Keycloak login page → JWT issued → Frontend stores token → sends `Authorization: Bearer <token>` on every API call → Backend validates JWT signature via Keycloak's JWKS endpoint → extracts roles from token → allows or denies (401/403).

### Roles & Access Matrix

| Role | Tables page (`/`, `/table/*`) | Kitchen page (`/kitchen`) | Admin page (`/admin`) | Menu write | Mark Ready |
|------|------|---------|-------|------------|------------|
| `table_staff` | Yes | No | No | No | No |
| `kitchen_staff` | No | Yes | No | No | Yes |
| `admin` | Yes | Yes | Yes | Yes | Yes |

---

## Task 0: Keycloak Manual Setup (User does this — we provide docs)

**Create:** `docs/keycloak-setup.md`

Document step-by-step instructions for the user to configure in Keycloak admin console (`http://localhost:8080`):

1. Log in with `admin`/`admin`
2. Create realm: `happybellycafe`
3. Create client `bellycafe-app`:
   - Client type: OpenID Connect
   - Client authentication: OFF (public client for SPA)
   - Standard flow: ON
   - Valid redirect URIs: `http://localhost:3000/*`
   - Post-logout redirect URIs: `http://localhost:3000/*`
   - Web origins: `http://localhost:3000`
4. Create realm roles: `table_staff`, `kitchen_staff`, `admin`
5. Create test users & assign roles:
   - `waiter1` → `table_staff`
   - `cook1` → `kitchen_staff`
   - `boss` → `admin`
6. Set passwords (temporary: OFF)

Also document where Keycloak config values are used:
- Backend `.env`: `KEYCLOAK_URL`, `KEYCLOAK_REALM`, `KEYCLOAK_ISSUER`
- Frontend env: `NEXT_PUBLIC_KEYCLOAK_URL`, `NEXT_PUBLIC_KEYCLOAK_REALM`, `NEXT_PUBLIC_KEYCLOAK_CLIENT_ID`

---

## Task 1: Add Keycloak to Docker Compose

**Modify:** `docker-compose.yml`

Add Keycloak service:
```yaml
keycloak:
  image: quay.io/keycloak/keycloak:24.0
  command: start-dev
  environment:
    KEYCLOAK_ADMIN: admin
    KEYCLOAK_ADMIN_PASSWORD: admin
  ports:
    - "8080:8080"
  networks:
    - internal
```

Add env vars to `backend` service:
```yaml
environment:
  KEYCLOAK_URL: http://keycloak:8080
  KEYCLOAK_REALM: happybellycafe
  KEYCLOAK_ISSUER: http://localhost:8080
```

Add env vars to `frontend` service:
```yaml
environment:
  NEXT_PUBLIC_KEYCLOAK_URL: http://localhost:8080
  NEXT_PUBLIC_KEYCLOAK_REALM: happybellycafe
  NEXT_PUBLIC_KEYCLOAK_CLIENT_ID: bellycafe-app
```

> **Why two Keycloak URLs?** Backend fetches JWKS over Docker's internal network (`keycloak:8080`), but the JWT `iss` claim matches the browser-facing URL (`localhost:8080`). `KEYCLOAK_ISSUER` is used for JWT issuer validation.

**Modify:** `backend/.env` — add the three Keycloak vars (local dev defaults)

---

## Task 2: Backend — Auth Module (`backend/app/auth.py`)

**Create:** `backend/app/auth.py`
**Modify:** `backend/requirements.txt` — add `python-jose[cryptography]==3.3.0`

This module provides two FastAPI dependencies:

1. **`get_current_user(credentials)`** — validates JWT from `Authorization: Bearer` header:
   - Fetches JWKS from `{KEYCLOAK_URL}/realms/{realm}/protocol/openid-connect/certs` (cached in-memory)
   - Decodes & verifies JWT using RS256 (Keycloak's signing algorithm)
   - Validates issuer against `KEYCLOAK_ISSUER`
   - Returns decoded payload or raises `401`

2. **`require_role(*allowed_roles)`** — dependency factory:
   - Calls `get_current_user` first
   - Extracts `realm_access.roles` from JWT payload
   - Raises `403` if user doesn't have any of the allowed roles
   - Usage: `dependencies=[Depends(require_role("table_staff", "admin"))]`

Uses `HTTPBearer` security scheme (auto-extracts Bearer token from header).

---

## Task 3: Backend — Protect Routes with Auth Dependencies

**Modify:** each router file to add `Depends(require_role(...))` per endpoint.

| File | Endpoints | Allowed Roles |
|------|-----------|---------------|
| `api/tables.py` | `GET /api/tables`, `GET /api/tables/{num}/order` | `table_staff`, `admin` |
| `api/orders.py` | `POST .../order`, `PUT .../items`, `PUT .../items/{id}`, `POST .../checkout` | `table_staff`, `admin` |
| `api/orders.py` | `POST .../ready` | `kitchen_staff`, `admin` |
| `api/kitchen.py` | `GET /api/kitchen` | `kitchen_staff`, `admin` |
| `api/menu.py` | `GET /api/menu` | `table_staff`, `kitchen_staff`, `admin` |
| `api/menu.py` | `GET /api/menu/all`, `POST`, `PUT` | `admin` |

**Modify:** `backend/app/main.py` — update CORS to also allow `http://localhost:8080`.

`/api/health` stays public (no auth).

---

## Task 4: Backend — Update Tests to Mock Auth

**Modify:** `backend/tests/conftest.py`

- Override `get_current_user` dependency in the existing `http_client` fixture to return a mock admin payload (so all 55 existing tests continue passing without changes)
- Add `http_client_table_staff` and `http_client_kitchen_staff` fixtures for role-specific testing

**Create:** `backend/tests/integration/test_auth.py`

Tests:
- `test_kitchen_staff_cannot_access_tables` → 403
- `test_table_staff_cannot_access_kitchen` → 403
- `test_table_staff_cannot_create_menu_item` → 403
- `test_admin_can_access_all_endpoints` → 200

**Create:** `backend/tests/unit/test_auth.py`

Tests:
- `test_extract_roles_from_valid_payload`
- `test_extract_roles_empty_payload`
- `test_require_role_passes_with_matching_role`
- `test_require_role_fails_with_wrong_role`

---

## Task 5: Frontend — Keycloak Init & Auth Provider

**Modify:** `frontend/package.json` — add `keycloak-js: ^24.0.0`

**Create:** `frontend/src/auth/keycloak.ts` — Keycloak singleton instance configured from `NEXT_PUBLIC_*` env vars.

**Create:** `frontend/src/auth/AuthProvider.tsx` — React context provider:
- Initializes Keycloak with `onLoad: "login-required"` (immediate redirect to login)
- Exposes: `authenticated`, `token`, `roles`, `username`, `loading`, `logout()`, `hasRole(...roles)`
- Auto-refreshes token every 30s
- `checkLoginIframe: false` to avoid third-party cookie issues

**Export:** `useAuth()` hook for consuming auth state.

---

## Task 6: Frontend — Inject Auth Token into API Calls

**Modify:** `frontend/src/services/api.ts`
- Import keycloak singleton
- Add `Authorization: Bearer <token>` header to all requests (client-side only)
- On 401: attempt token refresh and retry; if refresh fails, logout

**Modify:** `frontend/src/services/orders.ts`
- `updateItemQuantity` uses raw `fetch` — add the same Bearer token header

---

## Task 7: Frontend — Auth Layout & Role-Based Navigation

**Create:** `frontend/src/components/AuthenticatedLayout.tsx`
- Wraps children with `<AuthProvider>`
- Renders nav bar with conditional links based on `hasRole()`
- Shows username and Logout button

**Modify:** `frontend/src/app/layout.tsx`
- Remove hardcoded nav
- Wrap children with `<AuthenticatedLayout>`

---

## Task 8: Frontend — Route Guards for Protected Pages

**Create:** `frontend/src/components/RequireRole.tsx`
- Wraps page content; checks `hasRole()`
- Redirects to `/unauthorized` if user lacks required role

**Create:** `frontend/src/app/unauthorized/page.tsx` — "Access Denied" page

**Modify pages** to wrap content with `<RequireRole>`:
- `/` (page.tsx) → `roles={["table_staff", "admin"]}`
- `/kitchen/page.tsx` → `roles={["kitchen_staff", "admin"]}`
- `/admin/page.tsx` → `roles={["admin"]}` (also convert to client component)
- `/table/[id]/page.tsx` → `roles={["table_staff", "admin"]}`

---

## Task 9: Frontend — Update Tests to Mock Auth

**Create:** `frontend/src/__tests__/mocks/keycloak.ts` — mock keycloak-js module

**Modify:** Jest config — add `moduleNameMapper` for `@/auth/keycloak` → mock

**Mock `useAuth`** in component tests via:
```ts
jest.mock("@/auth/AuthProvider", () => ({
  useAuth: () => ({ authenticated: true, roles: ["admin"], hasRole: () => true, ... }),
  AuthProvider: ({ children }) => <>{children}</>,
}));
```

**Create:** `frontend/src/__tests__/components/RequireRole.test.tsx`
- Children render when user has required role
- "Access denied" shows when user lacks role

---

## Files Summary

| Action | File |
|--------|------|
| CREATE | `docs/keycloak-setup.md` |
| MODIFY | `docker-compose.yml` |
| MODIFY | `backend/.env` |
| MODIFY | `backend/requirements.txt` |
| CREATE | `backend/app/auth.py` |
| MODIFY | `backend/app/main.py` |
| MODIFY | `backend/app/api/tables.py` |
| MODIFY | `backend/app/api/orders.py` |
| MODIFY | `backend/app/api/menu.py` |
| MODIFY | `backend/app/api/kitchen.py` |
| MODIFY | `backend/tests/conftest.py` |
| CREATE | `backend/tests/integration/test_auth.py` |
| CREATE | `backend/tests/unit/test_auth.py` |
| MODIFY | `frontend/package.json` |
| CREATE | `frontend/src/auth/keycloak.ts` |
| CREATE | `frontend/src/auth/AuthProvider.tsx` |
| MODIFY | `frontend/src/services/api.ts` |
| MODIFY | `frontend/src/services/orders.ts` |
| CREATE | `frontend/src/components/AuthenticatedLayout.tsx` |
| MODIFY | `frontend/src/app/layout.tsx` |
| CREATE | `frontend/src/components/RequireRole.tsx` |
| CREATE | `frontend/src/app/unauthorized/page.tsx` |
| MODIFY | `frontend/src/app/page.tsx` |
| MODIFY | `frontend/src/app/kitchen/page.tsx` |
| MODIFY | `frontend/src/app/admin/page.tsx` |
| MODIFY | `frontend/src/app/table/[id]/page.tsx` |
| CREATE | `frontend/src/__tests__/mocks/keycloak.ts` |
| CREATE | `frontend/src/__tests__/components/RequireRole.test.tsx` |

---

## Verification

```bash
# 1. Backend tests (85%+ coverage, auth mocked)
cd backend && .venv/bin/pytest --cov=app --cov-report=term-missing --cov-fail-under=85

# 2. Frontend tests (80%+ coverage, keycloak mocked)
cd frontend && npx jest --coverage --coverageThreshold='{"global":{"lines":80}}'

# 3. Manual E2E:
# - docker compose up --build
# - Configure Keycloak per docs/keycloak-setup.md
# - Login as waiter1 → only Tables visible, /kitchen shows Access Denied
# - Login as cook1 → only Kitchen visible, / shows Access Denied
# - Login as boss → all pages visible
# - Logout works from each role
```
