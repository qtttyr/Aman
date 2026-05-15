import { MapPinIcon, SirenIcon, WifiHighIcon, WifiSlashIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAppStore } from "@/store/useAppStore"
import { useUserStore } from "@/store/useUserStore"
import type { EnvironmentProfile } from "@/types/survival"

const environments: Array<{ value: EnvironmentProfile; label: string }> = [
  { value: "forest", label: "Forest" },
  { value: "mountain", label: "Mountain" },
  { value: "water", label: "Water" },
  { value: "urban", label: "Urban" },
]

export function Header() {
  const { connection, environment, setEnvironment, setRedMode } = useAppStore()
  const coordinates = useUserStore((state) => state.coordinates)
  const online = connection !== "offline"

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-background/92 backdrop-blur-xl">
      <div className="mx-auto flex h-13 max-w-5xl items-center justify-between gap-2 px-3 sm:h-14 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <span className="text-sm font-black">A</span>
          </div>
          <div className="min-w-0">
            <p className="text-base font-semibold leading-none">Aman</p>
            <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
              <MapPinIcon className="size-3" />
              {coordinates.lat.toFixed(2)}, {coordinates.lon.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="app-chip hidden sm:inline-flex">
            {online ? <WifiHighIcon className="size-4 text-chart-2" /> : <WifiSlashIcon className="size-4 text-destructive" />}
            {online ? "Online" : "Offline"}
          </div>
          <div className="grid size-8 place-items-center rounded-lg bg-muted/70 text-primary ring-1 ring-white/10 sm:hidden">
            {online ? <WifiHighIcon className="size-4" /> : <WifiSlashIcon className="size-4 text-destructive" />}
          </div>
          <Select value={environment} onValueChange={(value) => setEnvironment(value as EnvironmentProfile)}>
            <SelectTrigger className="h-8 w-[108px] bg-muted/70 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {environments.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="destructive" size="icon" onClick={() => setRedMode(true)} aria-label="Emergency mode">
            <SirenIcon className="size-4" weight="fill" />
          </Button>
        </div>
      </div>
    </header>
  )
}
