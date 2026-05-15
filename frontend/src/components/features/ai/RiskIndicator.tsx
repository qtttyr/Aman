import { WarningIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import type { RiskLevel } from "@/types/survival"

const riskMeta: Record<RiskLevel, { label: string; className: string }> = {
  low: { label: "Low", className: "text-chart-2" },
  medium: { label: "Medium", className: "text-chart-3" },
  high: { label: "High", className: "text-primary" },
  critical: { label: "Critical", className: "text-destructive" },
}

interface RiskIndicatorProps {
  level: RiskLevel
  score: number
}

export function RiskIndicator({ level, score }: RiskIndicatorProps) {
  const meta = riskMeta[level]

  return (
    <div className="app-card p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Risk</p>
          <p className={cn("mt-1 text-2xl font-semibold", meta.className)}>{meta.label}</p>
        </div>
        <WarningIcon className={cn("size-7", meta.className)} weight="fill" />
      </div>
      <div className="mt-4 h-2 rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}
