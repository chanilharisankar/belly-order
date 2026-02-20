from contextlib import asynccontextmanager
import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.models.menu import MenuItem
from app.api.menu import router as menu_router

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/happybellycafe")
    await init_db(uri, [MenuItem])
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


@app.get("/api/health")
async def health():
    return {"status": "ok"}
