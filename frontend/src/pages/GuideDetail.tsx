import { ArrowLeftIcon } from "@phosphor-icons/react"
import { Link, useParams } from "react-router-dom"

import { Checklist } from "@/components/features/academy/Checklist"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useOfflineDB } from "@/hooks/useOfflineDB"

export function GuideDetail() {
  const { id } = useParams()
  const { courses } = useOfflineDB()
  const course = courses.find((item) => item.id === id) ?? courses[0]

  if (!course) return null

  return (
    <div className="grid gap-3">
      <Button asChild variant="ghost" className="w-fit">
        <Link to="/academy">
          <ArrowLeftIcon className="size-4" />
          Back
        </Link>
      </Button>
      <Card className="app-card py-0">
        <CardContent className="grid gap-4 p-4">
          <div>
            <p className="text-sm text-muted-foreground">{course.duration}</p>
            <h1 className="mt-1 text-3xl font-semibold">{course.title}</h1>
          </div>
          <Checklist steps={course.steps} />
        </CardContent>
      </Card>
    </div>
  )
}
