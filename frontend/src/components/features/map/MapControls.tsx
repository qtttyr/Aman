import { CrosshairIcon, FirstAidKitIcon, HouseLineIcon, RadioButtonIcon, WavesIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

const filters = [
  { label: "All", value: null, icon: CrosshairIcon },
  { label: "Shelter", value: "shelter", icon: HouseLineIcon },
  { label: "Water", value: "water", icon: WavesIcon },
  { label: "Aid", value: "medical", icon: FirstAidKitIcon },
  { label: "Signal", value: "signal", icon: RadioButtonIcon },
]

interface MapControlsProps {
  activeFilter: string | null
  onChange: (filter: string | null) => void
}

export function MapControls({ activeFilter, onChange }: MapControlsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {filters.map(({ label, value, icon: Icon }) => (
        <button
          key={label}
          type="button"
          onClick={() => onChange(value)}
          className={cn(
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium ring-1 ring-white/10 transition",
            activeFilter === value
              ? "bg-primary text-primary-foreground ring-primary"
              : "bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="size-3.5" weight={activeFilter === value ? "fill" : "regular"} />
          {label}
        </button>
      ))}
    </div>
  )
}
