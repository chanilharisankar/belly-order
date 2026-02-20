# M0 — Project Skeleton

**Goal:** Runnable project with Docker, empty FastAPI app, empty Next.js app, and shared layout.

**Depends on:** Nothing (first milestone)

---

## Tasks

### 1. Docker & Database
- [ ] Create `docker-compose.yml` with:
  - `mongo` — MongoDB 7, named volume `mongo_data`, internal network only
  - `backend` — FastAPI, port 8000, depends on mongo
  - `frontend` — Next.js, port 3000
- [ ] Create `backend/.env` with `MONGODB_URI=mongodb://mongo:27017/happybellycafe`
- [ ] Create `backend/.env.test` with `TEST_MONGODB_URI=mongodb://localhost:27017/happybellycafe_test`

### 2. Backend Skeleton
- [ ] Create `backend/requirements.txt` (fastapi, uvicorn, beanie, motor, pydantic, python-dotenv)
- [ ] Create `backend/requirements-dev.txt` (pytest, pytest-asyncio, pytest-cov, httpx, mongomock-motor)
- [ ] Create `backend/app/__init__.py`
- [ ] Create `backend/app/main.py` — FastAPI app with title "HappyBellyCafe API", CORS middleware, health check at `GET /api/health`
- [ ] Create `backend/app/database.py` — Beanie init function (connection + document model registration)
- [ ] Create empty model files: `backend/app/models/__init__.py`, `menu.py`, `order.py`
- [ ] Create empty schema files: `backend/app/schemas/__init__.py`, `menu.py`, `order.py`
- [ ] Create empty API router files: `backend/app/api/__init__.py`, `menu.py`, `tables.py`, `orders.py`, `kitchen.py`, `admin.py`
- [ ] Create `backend/Dockerfile`

### 3. Frontend Skeleton
- [ ] Initialize Next.js 15 with TypeScript + Tailwind in `frontend/`
- [ ] Create `frontend/src/app/layout.tsx` — root layout with nav bar (Tables | Kitchen | Admin links)
- [ ] Create `frontend/src/app/page.tsx` — placeholder "Tables" page
- [ ] Create `frontend/src/app/kitchen/page.tsx` — placeholder
- [ ] Create `frontend/src/app/admin/page.tsx` — placeholder
- [ ] Create `frontend/src/app/table/[id]/page.tsx` — placeholder
- [ ] Create `frontend/src/app/table/[id]/checkout/page.tsx` — placeholder
- [ ] Create empty type files: `frontend/src/types/menu.ts`, `order.ts`
- [ ] Create empty service files: `frontend/src/services/api.ts`, `menu.ts`, `orders.ts`, `kitchen.ts`, `admin.ts`
- [ ] Create `frontend/Dockerfile`
- [ ] Configure `frontend/next.config.ts` to proxy `/api/*` → `http://backend:8000`

### 4. Test Infrastructure
- [ ] Create `backend/tests/__init__.py`, `backend/tests/conftest.py` (empty fixtures scaffold)
- [ ] Create `backend/tests/unit/__init__.py`, `backend/tests/integration/__init__.py`
- [ ] Set up Jest config: `frontend/jest.config.ts`, `frontend/jest.setup.ts`
- [ ] Create `frontend/__tests__/` directory structure

## Verification

```bash
# Docker builds and starts
docker compose up --build

# Backend health check responds
curl http://localhost:8000/api/health

# Frontend loads with nav bar
open http://localhost:3000

# Backend tests run (0 tests, no errors)
cd backend && pytest -v

# Frontend tests run (0 tests, no errors)
cd frontend && npx jest
```

## Commit
```
feat: project skeleton with Docker, FastAPI, Next.js, and test infrastructure
```
