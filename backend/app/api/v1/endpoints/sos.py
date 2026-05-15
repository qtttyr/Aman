from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from app.models.schemas import ApiResult, SOSPacket, SOSPacketStatus, SosPacketCreate
from app.services.sos_service import sos_service

router = APIRouter()


@router.post("/api/v1/sos", response_model=ApiResult)
async def submit_sos(packet: SosPacketCreate):
    sos_packet = SOSPacket(
        id=packet.id or "",
        coordinates=packet.coordinates,
        health=packet.health,
        threat=packet.threat,
        note=packet.note,
        sensors=packet.sensors,
        status=SOSPacketStatus.queued,
        createdAt=packet.createdAt or datetime.now(timezone.utc).isoformat(),
    )

    result = await sos_service.receive_packet(sos_packet)

    return ApiResult(
        data=result.model_dump(),
        source="backend",
        cachedAt=datetime.now(timezone.utc).isoformat(),
    )


@router.get("/api/v1/sos", response_model=ApiResult)
async def list_sos_packets():
    packets = await sos_service.get_all_packets()

    return ApiResult(
        data=[p.model_dump() for p in packets],
        source="backend",
        cachedAt=datetime.now(timezone.utc).isoformat(),
    )


@router.get("/api/v1/sos/{packet_id}", response_model=ApiResult)
async def get_sos_packet(packet_id: str):
    packet = await sos_service.get_packet(packet_id)
    if packet is None:
        raise HTTPException(status_code=404, detail="SOS packet not found")

    return ApiResult(
        data=packet.model_dump(),
        source="backend",
        cachedAt=datetime.now(timezone.utc).isoformat(),
    )
