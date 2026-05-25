import type { Course } from "../types"

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "bg-green-100 text-green-800",
  "easy-medium": "bg-lime-100 text-lime-800",
  medium: "bg-yellow-100 text-yellow-800",
  "medium-hard": "bg-orange-100 text-orange-800",
  hard: "bg-red-100 text-red-800",
}

interface CourseCardProps {
  course: Course
}

export default function CourseCard({ course }: CourseCardProps) {
  const badgeClass =
    DIFFICULTY_COLORS[course.difficulty] ?? "bg-gray-100 text-gray-700"

  return (
    <div className="inline-block text-left my-1 border border-gray-200 rounded-lg p-3 bg-white shadow-sm max-w-xs">
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-bold text-umich-blue text-sm">{course.course_id}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badgeClass}`}>
          {course.difficulty}
        </span>
      </div>
      <p className="text-xs font-semibold text-gray-700 mb-1">{course.title}</p>
      <p className="text-xs text-gray-500">{course.credits} credits</p>
      {course.prerequisites && course.prerequisites.length > 0 && (
        <p className="text-xs text-gray-400 mt-1">
          Prereqs: {Array.isArray(course.prerequisites)
            ? course.prerequisites.join(", ")
            : course.prerequisites}
        </p>
      )}
    </div>
  )
}
