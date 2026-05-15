import uuid
from datetime import datetime, timedelta, timezone

from app.core.constants import SOS_EXPIRY_HOURS
from app.models.schemas import SOSPacket, SOSPacketStatus, SyncItem

_store: dict[str, SOSPacket] = {}


class SosService:
    async def receive_packet(self, packet: SOSPacket) -> SOSPacket:
        now = datetime.now(timezone.utc)
        packet.createdAt = packet.createdAt or now.isoformat()

        if not packet.id:
            packet.id = uuid.uuid4().hex[:12]

        packet.status = SOSPacketStatus.sent
        _store[packet.id] = packet

        return packet

    async def get_packet(self, packet_id: str) -> SOSPacket | None:
        return _store.get(packet_id)

    async def get_all_packets(self) -> list[SOSPacket]:
        cutoff = datetime.now(timezone.utc) - timedelta(hours=SOS_EXPIRY_HOURS)
        return [
            p for p in _store.values()
            if datetime.fromisoformat(p.createdAt) > cutoff
        ]

    async def process_sync(self, items: list[SyncItem]) -> tuple[list[str], list[str]]:
        accepted: list[str] = []
        rejected: list[str] = []

        for item in items:
            try:
                if item.type == "sos":
                    pkt = SOSPacket(
                        id=item.id or uuid.uuid4().hex[:12],
                        coordinates=item.payload.get("coordinates", {}),
                        health=item.payload.get("health", "stable"),
                        threat=item.payload.get("threat", "lost"),
                        note=item.payload.get("note", ""),
                        sensors=item.payload.get("sensors", {}),
                        status=SOSPacketStatus.sent,
                        createdAt=item.createdAt,
                    )
                    _store[pkt.id] = pkt
                    accepted.append(pkt.id)
                else:
                    rejected.append(item.id or "unknown")
            except Exception:
                rejected.append(item.id or "unknown")

        return accepted, rejected


sos_service = SosService()
