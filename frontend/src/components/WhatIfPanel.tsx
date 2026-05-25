import { useEffect, useState } from "react"
import { whatIfGPA } from "../api"
import CourseGradeTable, { type CourseRow } from "./CourseGradeTable"
import type { WhatIfResult } from "../types"

interface WhatIfPanelProps {
  current: CourseRow[]
}

export default function WhatIfPanel({ current }: WhatIfPanelProps) {
  const [projected, setProjected] = useState<CourseRow[]>([
    { course_id: "", credits: 4, grade: "A" },
  ])
  const [result, setResult] = useState<WhatIfResult | null>(null)

  useEffect(() => {
    const validCurrent = current.filter((r) => r.course_id.trim() && r.credits > 0 && r.grade)
    const validProjected = projected.filter((r) => r.course_id.trim() && r.credits > 0 && r.grade)
    if (validCurrent.length === 0 && validProjected.length === 0) {
      setResult(null)
      return
    }
    whatIfGPA(validCurrent, validProjected)
      .then(setResult)
      .catch(() => setResult(null))
  }, [current, projected])

  const delta = result?.delta ?? 0

  return (
    <div className="space-y-4">
      <CourseGradeTable
        rows={projected}
        onChange={setProjected}
        onGpaChange={() => {}}
        label="Projected Courses"
      />

      {result && (
        <div className="bg-gray-50 rounded-lg p-4 space-y-2 border border-gray-200">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Current GPA</span>
            <span className="font-semibold">{result.current_gpa.toFixed(3)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Projected GPA</span>
            <span className="font-semibold">{result.projected_gpa.toFixed(3)}</span>
          </div>
          <div className="flex justify-between text-sm border-t pt-2">
            <span className="text-gray-600">Change</span>
            <span
              className={`font-bold ${
                delta > 0 ? "text-green-600" : delta < 0 ? "text-red-600" : "text-gray-600"
              }`}
            >
              {delta > 0 ? "+" : ""}{delta.toFixed(3)}
            </span>
          </div>
          <div className="flex justify-between text-xs text-gray-400">
            <span>Added credits</span>
            <span>{result.added_credits}</span>
          </div>
        </div>
      )}

      {!result && (
        <p className="text-xs text-gray-400 italic">
          Add projected courses above to see the impact on your GPA.
        </p>
      )}
    </div>
  )
}
