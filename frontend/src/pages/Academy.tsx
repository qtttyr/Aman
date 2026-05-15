import { CourseCard } from "@/components/features/academy/CourseCard"
import { useOfflineDB } from "@/hooks/useOfflineDB"
import { useAppStore } from "@/store/useAppStore"

export function Academy() {
  const { courses } = useOfflineDB()
  const environment = useAppStore((state) => state.environment)
  const sortedCourses = [...courses].sort((a, b) => Number(b.environment === environment) - Number(a.environment === environment))

  return (
    <div className="grid gap-3">
      <section className="app-card p-4">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">Saved offline</p>
        <h1 className="mt-1 text-3xl font-semibold">Survival guides</h1>
      </section>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sortedCourses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </section>
    </div>
  )
}
