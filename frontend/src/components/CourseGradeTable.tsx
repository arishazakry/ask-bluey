import { useEffect } from "react"
import { calculateGPA } from "../api"
import type { GPAResult } from "../types"

const GRADES = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "E", "F"]

export interface CourseRow {
  course_id: string
  credits: number
  grade: string
}

interface CourseGradeTableProps {
  rows: CourseRow[]
  onChange: (rows: CourseRow[]) => void
  onGpaChange: (result: GPAResult | null) => void
  label?: string
}

export default function CourseGradeTable({
  rows,
  onChange,
  onGpaChange,
  label = "Course History",
}: CourseGradeTableProps) {
  // Recalculate GPA every time rows change
  useEffect(() => {
    const valid = rows.filter((r) => r.course_id.trim() && r.credits > 0 && r.grade)
    if (valid.length === 0) {
      onGpaChange(null)
      return
    }
    calculateGPA(valid).then(onGpaChange).catch(() => onGpaChange(null))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows])

  function updateRow(index: number, field: keyof CourseRow, value: string | number) {
    const updated = [...rows]
    updated[index] = { ...updated[index], [field]: value }
    onChange(updated)
  }

  function addRow() {
    onChange([...rows, { course_id: "", credits: 4, grade: "A" }])
  }

  function removeRow(index: number) {
    onChange(rows.filter((_, i) => i !== index))
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-2">{label}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-500 border-b">
              <th className="text-left py-1 pr-2 font-medium">Course ID</th>
              <th className="text-left py-1 pr-2 font-medium w-20">Credits</th>
              <th className="text-left py-1 pr-2 font-medium w-24">Grade</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-gray-100">
                <td className="py-1 pr-2">
                  <input
                    type="text"
                    value={row.course_id}
                    onChange={(e) => updateRow(i, "course_id", e.target.value.toUpperCase())}
                    placeholder="EECS 281"
                    className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-umich-blue"
                  />
                </td>
                <td className="py-1 pr-2">
                  <input
                    type="number"
                    value={row.credits}
                    onChange={(e) => updateRow(i, "credits", Number(e.target.value))}
                    min={1}
                    max={6}
                    className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-umich-blue"
                  />
                </td>
                <td className="py-1 pr-2">
                  <select
                    value={row.grade}
                    onChange={(e) => updateRow(i, "grade", e.target.value)}
                    className="w-full border border-gray-300 rounded px-1 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-umich-blue"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </td>
                <td className="py-1">
                  <button
                    onClick={() => removeRow(i)}
                    className="text-gray-300 hover:text-red-500 text-base leading-none"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        onClick={addRow}
        className="mt-2 text-xs text-umich-blue hover:underline"
      >
        + Add course
      </button>
    </div>
  )
}
