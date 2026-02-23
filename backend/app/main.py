from contextlib import asynccontextmanager
import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.models.menu import MenuItem
from app.models.order import Order
from app.api.menu import router as menu_router
from app.api.tables import router as tables_router
from app.api.orders import router as orders_router
from app.api.kitchen import router as kitchen_router

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/happybellycafe")
    await init_db(uri, [MenuItem, Order])
    yield


app = FastAPI(title="HappyBellyCafe API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(menu_router, prefix="/api/menu")
app.include_router(tables_router, prefix="/api/tables")
app.include_router(orders_router, prefix="/api/orders")
app.include_router(kitchen_router, prefix="/api/kitchen")


@app.get("/api/health")
async def health():
    return {"status": "ok"}
