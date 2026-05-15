import { CellSignalHighIcon, CellSignalLowIcon, CellSignalMediumIcon } from "@phosphor-icons/react"

interface SignalStrengthProps {
  value: number
}

export function SignalStrength({ value }: SignalStrengthProps) {
  const Icon = value > 55 ? CellSignalHighIcon : value > 24 ? CellSignalMediumIcon : CellSignalLowIcon

  return (
    <div className="app-card flex items-center justify-between p-4">
      <div>
        <p className="text-sm text-muted-foreground">Signal</p>
        <p className="mt-1 text-2xl font-semibold">{value}%</p>
      </div>
      <Icon className="size-7 text-primary" weight="bold" />
    </div>
  )
}
