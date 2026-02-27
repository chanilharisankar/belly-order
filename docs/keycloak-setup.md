# Keycloak Setup Guide

After running `docker compose up --build`, Keycloak will be available at **http://localhost:8080**.

---

## 1. Login to Admin Console

- URL: http://localhost:8080
- Username: `admin`
- Password: `admin`

---

## 2. Create Realm

1. Click the realm dropdown (top-left, shows "master")
2. Click **Create realm**
3. Realm name: `happybellycafe`
4. Click **Create**

---

## 3. Create Client

1. Go to **Clients** > **Create client**
2. Client type: **OpenID Connect**
3. Client ID: `bellycafe-app`
4. Click **Next**
5. Client authentication: **OFF** (public client for SPA)
6. Standard flow: **ON**
7. Click **Next**
8. Set the following URLs:
   - Valid redirect URIs: `http://localhost:3000/*`
   - Valid post-logout redirect URIs: `http://localhost:3000/*`
   - Web origins: `http://localhost:3000`
9. Click **Save**

---

## 4. Create Realm Roles

1. Go to **Realm roles** > **Create role**
2. Create three roles:
   - `table_staff`
   - `kitchen_staff`
   - `admin`

---

## 5. Create Test Users & Assign Roles

1. Go to **Users** > **Add user**
2. Create three users:

| Username  | Password  | Temporary | Role           |
|-----------|-----------|-----------|----------------|
| `waiter1` | `waiter1` | OFF       | `table_staff`  |
| `cook1`   | `cook1`   | OFF       | `kitchen_staff` |
| `boss`    | `boss`    | OFF       | `admin`        |

For each user:
1. Create the user with the username
2. Go to **Credentials** tab > **Set password** > enter password > set Temporary to **OFF**
3. Go to **Role mapping** tab > **Assign role** > select the role from the table above

---

## 6. Verify Setup

```bash
# Test token fetch via direct access grant:
curl -X POST http://localhost:8080/realms/happybellycafe/protocol/openid-connect/token \
  -d "client_id=bellycafe-app" \
  -d "username=boss" \
  -d "password=boss" \
  -d "grant_type=password"
```

You should get a JSON response with `access_token`, `refresh_token`, etc.

---

## 7. Where Config Values Are Used

| Variable | Location | Value |
|----------|----------|-------|
| `KEYCLOAK_URL` | `backend/.env` / docker-compose | Internal Docker URL for JWKS fetch |
| `KEYCLOAK_REALM` | `backend/.env` / docker-compose | `happybellycafe` |
| `KEYCLOAK_ISSUER` | `backend/.env` / docker-compose | Browser-facing URL for JWT issuer validation |
| `NEXT_PUBLIC_KEYCLOAK_URL` | docker-compose (frontend) | `http://localhost:8080` |
| `NEXT_PUBLIC_KEYCLOAK_REALM` | docker-compose (frontend) | `happybellycafe` |
| `NEXT_PUBLIC_KEYCLOAK_CLIENT_ID` | docker-compose (frontend) | `bellycafe-app` |

> **Why two Keycloak URLs?** The backend fetches JWKS over Docker's internal network (`keycloak:8080`), but the JWT `iss` claim matches the browser-facing URL (`localhost:8080`). `KEYCLOAK_ISSUER` is used for JWT issuer validation.
