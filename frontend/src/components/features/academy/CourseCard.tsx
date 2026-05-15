import { ArrowRightIcon, BookOpenIcon } from "@phosphor-icons/react"
import { Link } from "react-router-dom"

import type { AcademyCourse } from "@/types/survival"

interface CourseCardProps {
  course: AcademyCourse
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Link to={`/academy/${course.id}`} className="app-card grid min-h-28 content-between p-3 transition active:scale-[0.99]">
      <div className="flex items-start justify-between gap-3">
        <BookOpenIcon className="size-5 shrink-0 text-primary" weight="fill" />
        <span className="text-xs text-muted-foreground">{course.duration}</span>
      </div>
      <div>
        <h2 className="line-clamp-2 font-semibold leading-5">{course.title}</h2>
        <p className="mt-2 inline-flex items-center gap-1 text-xs text-primary">
          Open <ArrowRightIcon className="size-3" />
        </p>
      </div>
    </Link>
  )
}
