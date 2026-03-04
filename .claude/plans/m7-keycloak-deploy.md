# M7a — Keycloak Deployment & Configuration

## Context

Before implementing authentication in the app, Keycloak itself needs to be running and configured. This plan covers adding Keycloak to Docker Compose and documenting the manual realm/client/role setup the user will perform in the Keycloak admin console.

---

## Task 1: Add Keycloak to Docker Compose

**Modify:** `docker-compose.yml`

Add Keycloak service:
```yaml
keycloak:
  image: quay.io/keycloak/keycloak:26.5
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
  KEYCLOAK_URL: http://keycloak:8080        # internal Docker network (for JWKS fetch)
  KEYCLOAK_REALM: happybellycafe
  KEYCLOAK_ISSUER: http://localhost:8080     # browser-facing URL (for JWT issuer validation)
```

Add env vars to `frontend` service:
```yaml
environment:
  NEXT_PUBLIC_KEYCLOAK_URL: http://localhost:8080
  NEXT_PUBLIC_KEYCLOAK_REALM: happybellycafe
  NEXT_PUBLIC_KEYCLOAK_CLIENT_ID: bellycafe-app
```

**Modify:** `backend/.env` — add local dev defaults:
```
KEYCLOAK_URL=http://localhost:8080
KEYCLOAK_REALM=happybellycafe
KEYCLOAK_ISSUER=http://localhost:8080
```

> **Why two Keycloak URLs?** Backend fetches JWKS over Docker's internal network (`keycloak:8080`), but the JWT `iss` claim matches the browser-facing URL (`localhost:8080`). `KEYCLOAK_ISSUER` is used for JWT issuer validation.

---

## Task 2: Create Keycloak Setup Documentation

**Create:** `docs/keycloak-setup.md`

### What the user needs to do in Keycloak Admin Console (`http://localhost:8080`):

**1. Login** — `admin` / `admin`

**2. Create Realm** — `happybellycafe`
- Click the realm dropdown (top-left) → "Create realm"
- Name: `happybellycafe` → Create

**3. Create Client** — `bellycafe-app`
- Clients → Create client
- Client type: OpenID Connect
- Client ID: `bellycafe-app`
- Client authentication: **OFF** (public client for SPA)
- Standard flow: **ON**
- Settings:
  - Valid redirect URIs: `http://localhost:3000/*`
  - Valid post-logout redirect URIs: `http://localhost:3000/*`
  - Web origins: `http://localhost:3000`

**4. Create Realm Roles**
- Realm roles → Create role (×3):
  - `table_staff`
  - `kitchen_staff`
  - `admin`

**5. Create Test Users & Assign Roles**
- Users → Add user (×3):

| Username | Password | Temporary | Role |
|----------|----------|-----------|------|
| `waiter1` | `waiter1` | OFF | `table_staff` |
| `cook1` | `cook1` | OFF | `kitchen_staff` |
| `boss` | `boss` | OFF | `admin` |

- For each user: Credentials tab → Set password → Role mapping tab → Assign role

**6. Where these config values are used**
- Backend `.env`: `KEYCLOAK_URL`, `KEYCLOAK_REALM`, `KEYCLOAK_ISSUER`
- Frontend env (docker-compose): `NEXT_PUBLIC_KEYCLOAK_URL`, `NEXT_PUBLIC_KEYCLOAK_REALM`, `NEXT_PUBLIC_KEYCLOAK_CLIENT_ID`

---

## Verification

```bash
# 1. Start services
docker compose up --build

# 2. Keycloak admin console loads
open http://localhost:8080    # login: admin/admin

# 3. After manual setup — test token fetch via direct access grant:
curl -X POST http://localhost:8080/realms/happybellycafe/protocol/openid-connect/token \
  -d "client_id=bellycafe-app" \
  -d "username=boss" \
  -d "password=boss" \
  -d "grant_type=password"
# Should return a JSON with access_token, refresh_token, etc.

# 4. Existing app still works (no auth changes yet)
open http://localhost:3000
```
