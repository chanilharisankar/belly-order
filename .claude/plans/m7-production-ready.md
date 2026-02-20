# M6 — Production Ready

**Goal:** Full Docker Compose stack works end-to-end, coverage targets met, final polish.

**Depends on:** M5 (admin dashboard)

---

## Tasks

### 1. Docker — Full Stack
- [ ] Finalize `backend/Dockerfile` — multi-stage, install deps, run uvicorn
- [ ] Finalize `frontend/Dockerfile` — multi-stage, build Next.js, run with node
- [ ] Update `docker-compose.yml` — all three services build and connect
- [ ] Verify `frontend/next.config.ts` proxies `/api/*` → `http://backend:8000`
- [ ] Test `docker compose up --build` starts all services cleanly

### 2. Backend — Final Polish
- [ ] Add MongoDB indexes to Beanie models:
  - `orders`: `(table_number, status)`, `(status, created_at)`, `(status, checked_out_at)`
  - `menu_items`: `(category, available)`
- [ ] Add proper error responses (consistent error envelope across all endpoints)
- [ ] Add FastAPI metadata (description, version, tags)
- [ ] Run full coverage check — must hit 85%+

### 3. Frontend — Final Polish
- [ ] Responsive layout check — works on tablet-sized screens (primary use case)
- [ ] Loading states for all data-fetching pages
- [ ] Error states for failed API calls
- [ ] Run full coverage check — must hit 80%+

### 4. Coverage & CI
- [ ] Backend: `pytest --cov=app --cov-report=term-missing --cov-fail-under=85`
- [ ] Frontend: `npx jest --coverage --coverageThreshold='{"global":{"lines":80}}'`
- [ ] Fill any remaining test gaps

### 5. End-to-End Manual Verification
- [ ] `docker compose up --build`
- [ ] Staff flow: `http://localhost:3000` → order on Table 3 → add items → checkout
- [ ] Kitchen flow: `http://localhost:3000/kitchen` → see order, auto-refresh, disappears after checkout
- [ ] Admin flow: `http://localhost:3000/admin` → stats update → history shows today's order
- [ ] API docs: `http://localhost:8000/docs` → all endpoints documented

## Verification

```bash
docker compose up --build
# All three services healthy

cd backend && pytest --cov=app --cov-report=term-missing --cov-fail-under=85
# 85%+ ✅

cd frontend && npx jest --coverage --coverageThreshold='{"global":{"lines":80}}'
# 80%+ ✅
```

## Commit
```
feat: production-ready Docker setup with indexes, polish, and full coverage
```
