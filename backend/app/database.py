from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient


async def init_db(uri: str, document_models: list):
    client = AsyncIOMotorClient(uri)
    await init_beanie(database=client.get_default_database(), document_models=document_models)
