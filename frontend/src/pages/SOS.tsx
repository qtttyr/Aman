import {
  ClockCounterClockwiseIcon,
  LightningIcon,
  SirenIcon,
  SpeakerHighIcon,
  XIcon,
} from "@phosphor-icons/react"
import { useEffect, useState } from "react"

import { postSos } from "@/api/services"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useSensors } from "@/hooks/useSensors"
import { useAppStore } from "@/store/useAppStore"
import { useSyncStore } from "@/store/useSyncStore"
import { useUserStore } from "@/store/useUserStore"
import type { HealthStatus, SOSPacket, ThreatType } from "@/types/survival"

const healthOptions: Array<{ value: HealthStatus; label: string }> = [
  { value: "stable", label: "Stable" },
  { value: "injured", label: "Injured" },
  { value: "hypothermia", label: "Cold" },
  { value: "dehydrated", label: "Thirst" },
]

const threatOptions: Array<{ value: ThreatType; label: string }> = [
  { value: "lost", label: "Lost" },
  { value: "medical", label: "Medical" },
  { value: "wildfire", label: "Fire" },
  { value: "flood", label: "Water" },
  { value: "earthquake", label: "Quake" },
  { value: "avalanche", label: "Snow" },
]

export function SOS() {
  const { isRedMode, setRedMode } = useAppStore()
  const user = useUserStore()
  const { queue, enqueueSOS, hydrateQueue } = useSyncStore()
  const sensors = useSensors()
  const [sending, setSending] = useState(false)
  const [sentPackets, setSentPackets] = useState<SOSPacket[]>([])
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    hydrateQueue()
  }, [hydrateQueue])

  async function queueSOS() {
    const packet: SOSPacket = {
      id: `sos-${Date.now()}`,
      coordinates: user.coordinates,
      health: user.health,
      threat: user.threat,
      note: user.note,
      sensors: {
        battery: user.battery,
        signal: user.signal,
        lightBeacon: sensors.lightBeacon,
        audioBeacon: sensors.audioBeacon,
      },
      status: "queued",
      createdAt: new Date().toISOString(),
    }

    await enqueueSOS(packet)
    setRedMode(true)

    setSending(true)
    const result = await postSos({ ...packet, status: "queued" })
    setSending(false)

    if (result) {
      setSentPackets((prev) => [result.data as SOSPacket, ...prev])
    }
  }

  return (
    <div className="grid gap-3">
      <section className="app-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Emergency mode</p>
            <h1 className="mt-1 text-4xl font-black tracking-tight">SOS</h1>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowHistory(!showHistory)}
              aria-label="History"
            >
              <ClockCounterClockwiseIcon className="size-5" />
            </Button>
            <Button
              variant={isRedMode ? "outline" : "destructive"}
              size="icon-lg"
              onClick={() => setRedMode(!isRedMode)}
              aria-label="Emergency mode"
            >
              {isRedMode ? <XIcon className="size-5" /> : <SirenIcon className="size-5" weight="fill" />}
            </Button>
          </div>
        </div>
      </section>

      {showHistory && (
        <section className="app-card p-3">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Sent packets</p>
          <div className="mt-2 grid gap-2 max-h-40 overflow-y-auto">
            {sentPackets.length === 0 && queue.length === 0 && (
              <p className="text-xs text-muted-foreground">No packets yet</p>
            )}
            {sentPackets.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg bg-muted/45 px-3 py-2">
                <div>
                  <p className="text-xs font-medium">{p.threat} &middot; {p.health}</p>
                  <p className="text-[10px] text-muted-foreground">{new Date(p.createdAt).toLocaleTimeString()}</p>
                </div>
                <span className="rounded bg-primary/15 px-2 py-0.5 text-[10px] text-primary">sent</span>
              </div>
            ))}
            {queue.map((q) => (
              <div key={q.id} className="flex items-center justify-between rounded-lg bg-muted/45 px-3 py-2 opacity-60">
                <div>
                  <p className="text-xs font-medium">{(q.payload as any)?.threat ?? "SOS"}</p>
                  <p className="text-[10px] text-muted-foreground">{new Date(q.createdAt).toLocaleTimeString()}</p>
                </div>
                <span className="rounded bg-yellow-500/15 px-2 py-0.5 text-[10px] text-yellow-500">queued</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3">
        <Select value={user.health} onValueChange={(value) => user.setHealth(value as HealthStatus)}>
          <SelectTrigger className="h-10 w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {healthOptions.map((item) => (
              <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={user.threat} onValueChange={(value) => user.setThreat(value as ThreatType)}>
          <SelectTrigger className="h-10 w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {threatOptions.map((item) => (
              <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      <Input
        value={user.note}
        onChange={(event) => user.setNote(event.target.value)}
        className="h-10 bg-card"
        placeholder="Describe your situation..."
      />

      <section className="grid grid-cols-3 gap-3">
        <Mini label="GPS" value={`${user.coordinates.lat.toFixed(2)}`} />
        <Mini label="Power" value={`${user.battery}%`} />
        <Mini label="Signal" value={`${user.signal}%`} />
      </section>

      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={sensors.toggleLightBeacon}
          className={`sos-beacon app-card flex h-24 flex-col items-center justify-center gap-2 font-semibold transition ${sensors.lightBeacon ? "active bg-primary text-primary-foreground" : ""}`}
        >
          <LightningIcon className="size-6" weight="fill" />
          Light
        </button>
        <button
          type="button"
          onClick={sensors.toggleAudioBeacon}
          className={`sos-beacon app-card flex h-24 flex-col items-center justify-center gap-2 font-semibold transition ${sensors.audioBeacon ? "active bg-primary text-primary-foreground" : ""}`}
        >
          <SpeakerHighIcon className="size-6" weight="fill" />
          {sensors.audioBeacon ? "Stop" : "Audio"}
        </button>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <Button size="lg" variant="destructive" onClick={queueSOS} disabled={sending}>
          {sending ? "Sending..." : "Send SOS"}
        </Button>
        <Button size="lg" variant="secondary" disabled>
          Sync &middot; {queue.length}
        </Button>
      </section>

      {sentPackets.length > 0 && (
        <section className="app-card p-3 text-center">
          <p className="text-xs font-medium text-chart-2">SOS packet sent successfully</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{sentPackets[0].id}</p>
        </section>
      )}
    </div>
  )
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="app-card p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="app-tabular mt-1 text-lg font-semibold">{value}</p>
    </div>
  )
}
