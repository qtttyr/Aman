import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react"

interface ChecklistProps {
  steps: string[]
  completed?: number[]
  onToggle?: (index: number) => void
}

export function Checklist({ steps, completed = [], onToggle }: ChecklistProps) {
  return (
    <div className="grid gap-2">
      {steps.map((step, index) => {
        const done = completed.includes(index)
        return (
          <button
            key={step}
            type="button"
            onClick={() => onToggle?.(index)}
            className="flex min-h-11 items-center gap-3 rounded-lg bg-muted/50 px-3 text-left text-sm transition hover:bg-muted"
          >
            {done ? (
              <CheckCircleIcon className="size-5 shrink-0 text-primary" weight="fill" />
            ) : (
              <CircleIcon className="size-5 shrink-0 text-muted-foreground" />
            )}
            <span>{step}</span>
          </button>
        )
      })}
    </div>
  )
}
