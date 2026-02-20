from typing import Literal
from pydantic import BaseModel, Field


MenuCategory = Literal[
    "momos", "noodles", "rice", "appetisers",
    "pasta", "soups", "drinks", "continentals"
]


class MenuItemCreate(BaseModel):
    name: str
    category: MenuCategory
    price: float = Field(gt=0)
    description: str
    available: bool = True


class MenuItemUpdate(BaseModel):
    name: str
    category: MenuCategory
    price: float = Field(gt=0)
    description: str
    available: bool


class MenuItemResponse(BaseModel):
    id: str
    name: str
    category: str
    price: float
    description: str
    available: bool
