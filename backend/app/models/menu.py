from beanie import Document


class MenuItem(Document):
    name: str
    category: str
    price: float
    description: str
    available: bool = True

    class Settings:
        name = "menu_items"
