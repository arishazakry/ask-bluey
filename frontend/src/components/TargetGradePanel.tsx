import { useEffect, useState } from "react"
import { targetGrade } from "../api"
import type { CourseRow } from "./CourseGradeTable"

interface TargetGradePanelProps {
  current: CourseRow[]
}

export default function TargetGradePanel({ current }: TargetGradePanelProps) {
  const [targetGpa, setTargetGpa] = useState<number>(3.5)
  const [upcomingCredits, setUpcomingCredits] = useState<number>(16)
  const [result, setResult] = useState<string | null>(null)

  useEffect(() => {
    const valid = current.filter((r) => r.course_id.trim() && r.credits > 0 && r.grade)
    if (targetGpa <= 0 || upcomingCredits <= 0) {
      setResult(null)
      return
    }
    targetGrade(valid, targetGpa, upcomingCredits)
      .then(setResult)
      .catch(() => setResult(null))
  }, [current, targetGpa, upcomingCredits])

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-600 mb-1">Target GPA</label>
          <input
            type="number"
            value={targetGpa}
            onChange={(e) => setTargetGpa(Number(e.target.value))}
            min={0}
            max={4.0}
            step={0.1}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-umich-blue"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-600 mb-1">Upcoming Credits</label>
          <input
            type="number"
            value={upcomingCredits}
            onChange={(e) => setUpcomingCredits(Number(e.target.value))}
            min={1}
            max={120}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-umich-blue"
          />
        </div>
      </div>

      {result !== null && (
        <div
          className={`rounded-lg p-4 border text-sm font-medium ${
            result === "Not achievable"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-green-50 border-green-200 text-green-800"
          }`}
        >
          {result === "Not achievable" ? (
            "⚠️ Not achievable — target GPA requires above a 4.0 average."
          ) : (
            <>
              You need at least a{" "}
              <span className="text-lg font-bold">{result}</span>{" "}
              across your next {upcomingCredits} credits to reach a {targetGpa.toFixed(2)} GPA.
            </>
          )}
        </div>
      )}
    </div>
  )
}
