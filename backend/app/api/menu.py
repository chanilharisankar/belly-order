from fastapi import APIRouter, HTTPException
from app.models.menu import MenuItem
from app.schemas.menu import MenuItemCreate, MenuItemUpdate, MenuItemResponse

router = APIRouter()


@router.get("/all", response_model=list[MenuItemResponse])
async def get_all_menu():
    items = await MenuItem.find_all().to_list()
    return [MenuItemResponse(id=str(item.id), **item.model_dump(exclude={"id", "revision_id"})) for item in items]


@router.get("", response_model=list[MenuItemResponse])
async def get_menu():
    items = await MenuItem.find(MenuItem.available == True).to_list()
    return [MenuItemResponse(id=str(item.id), **item.model_dump(exclude={"id", "revision_id"})) for item in items]


@router.post("/bulk", response_model=list[MenuItemResponse], status_code=201)
async def bulk_create_menu_items(items: list[MenuItemCreate]):
    if not items:
        return []
    results = []
    for item in items:
        doc = MenuItem(**item.model_dump())
        await doc.insert()
        results.append(MenuItemResponse(id=str(doc.id), **doc.model_dump(exclude={"id", "revision_id"})))
    return results


@router.post("", response_model=MenuItemResponse, status_code=201)
async def create_menu_item(item: MenuItemCreate):
    doc = MenuItem(**item.model_dump())
    await doc.insert()
    return MenuItemResponse(id=str(doc.id), **doc.model_dump(exclude={"id", "revision_id"}))


@router.put("/{item_id}", response_model=MenuItemResponse)
async def update_menu_item(item_id: str, data: MenuItemUpdate):
    item = await MenuItem.get(item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    await item.set(data.model_dump())
    return MenuItemResponse(id=str(item.id), **item.model_dump(exclude={"id", "revision_id"}))
