from fastapi import APIRouter

from app.models.schemas import SyncItem, SyncResponse
from app.services.sos_service import sos_service

router = APIRouter()


@router.post("/api/v1/sync", response_model=SyncResponse)
async def sync_items(items: list[SyncItem]):
    accepted, rejected = await sos_service.process_sync(items)

    return SyncResponse(accepted=accepted, rejected=rejected)
