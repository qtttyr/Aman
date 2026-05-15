import { LightningIcon, RadioButtonIcon, ShareNetworkIcon } from "@phosphor-icons/react"

const channels = [
  { label: "Sync", icon: ShareNetworkIcon, value: "Ready" },
  { label: "Light", icon: LightningIcon, value: "Ready" },
  { label: "Mesh", icon: RadioButtonIcon, value: "Standby" },
]

export function PeerStatus() {
  return (
    <div className="grid grid-cols-3 gap-2">
      {channels.map(({ label, icon: Icon, value }) => (
        <div key={label} className="rounded-lg bg-muted/50 p-3 text-center">
          <Icon className="mx-auto size-5 text-primary" weight="fill" />
          <p className="mt-2 text-sm font-medium">{label}</p>
          <p className="text-xs text-muted-foreground">{value}</p>
        </div>
      ))}
    </div>
  )
}
