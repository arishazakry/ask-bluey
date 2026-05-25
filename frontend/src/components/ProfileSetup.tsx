import { useState, type KeyboardEvent } from "react"
import type { StudentProfile } from "../types"

const GRADES = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "E", "F"]
const YEARS = ["Freshman", "Sophomore", "Junior", "Senior"]

interface ProfileSetupProps {
  onSubmit: (profile: StudentProfile) => void
}

interface CourseHistoryRow {
  course_id: string
  credits: number
  grade: string
}

export default function ProfileSetup({ onSubmit }: ProfileSetupProps) {
  const [major, setMajor] = useState("")
  const [year, setYear] = useState("Junior")
  const [completedInput, setCompletedInput] = useState("")
  const [completed, setCompleted] = useState<string[]>([])
  const [history, setHistory] = useState<CourseHistoryRow[]>([
    { course_id: "", credits: 4, grade: "A" },
  ])

  function addCourse() {
    const id = completedInput.trim().toUpperCase()
    if (id && !completed.includes(id)) {
      setCompleted([...completed, id])
      setCompletedInput("")
    }
  }

  function removeCompleted(id: string) {
    setCompleted(completed.filter((c) => c !== id))
    setHistory(history.filter((h) => h.course_id !== id))
  }

  function addHistoryRow() {
    setHistory([...history, { course_id: "", credits: 4, grade: "A" }])
  }

  function updateHistory(index: number, field: keyof CourseHistoryRow, value: string | number) {
    const updated = [...history]
    updated[index] = { ...updated[index], [field]: value }
    setHistory(updated)
  }

  function removeHistoryRow(index: number) {
    setHistory(history.filter((_, i) => i !== index))
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      addCourse()
    }
  }

  function handleSubmit() {
    if (!major.trim()) return
    const validHistory = history.filter(
      (h) => h.course_id.trim() && h.grade && h.credits > 0
    )
    onSubmit({
      major: major.trim(),
      year,
      completed_courses: completed,
      course_history: validHistory.map((h) => ({
        ...h,
        course_id: h.course_id.trim().toUpperCase(),
      })),
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-umich-blue rounded-full flex items-center justify-center">
            <span className="text-umich-maize font-bold text-lg">M</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-umich-blue">UMich AI Adviser</h1>
            <p className="text-sm text-gray-500">Set up your student profile to get started</p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Major */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Major</label>
            <input
              type="text"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              placeholder="e.g. Computer Science"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-umich-blue"
            />
          </div>

          {/* Year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-umich-blue"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Completed Courses */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Completed Courses
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={completedInput}
                onChange={(e) => setCompletedInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="e.g. EECS 281"
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-umich-blue"
              />
              <button
                onClick={addCourse}
                className="bg-umich-blue text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-umich-blue-light transition-colors"
              >
                Add
              </button>
            </div>
            {completed.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {completed.map((c) => (
                  <span
                    key={c}
                    className="flex items-center gap-1 bg-blue-50 text-umich-blue text-xs font-medium px-2 py-1 rounded-full"
                  >
                    {c}
                    <button
                      onClick={() => removeCompleted(c)}
                      className="text-gray-400 hover:text-red-500 ml-1 leading-none"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Course History (for GPA) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Grade History <span className="text-gray-400 font-normal">(optional, for GPA)</span>
            </label>
            <div className="space-y-2">
              {history.map((row, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={row.course_id}
                    onChange={(e) => updateHistory(i, "course_id", e.target.value)}
                    placeholder="Course ID"
                    className="flex-1 border border-gray-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-umich-blue"
                  />
                  <input
                    type="number"
                    value={row.credits}
                    onChange={(e) => updateHistory(i, "credits", Number(e.target.value))}
                    min={1}
                    max={6}
                    className="w-16 border border-gray-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-umich-blue"
                  />
                  <select
                    value={row.grade}
                    onChange={(e) => updateHistory(i, "grade", e.target.value)}
                    className="w-20 border border-gray-300 rounded px-1 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-umich-blue"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => removeHistoryRow(i)}
                    className="text-gray-400 hover:text-red-500 text-sm"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addHistoryRow}
              className="mt-2 text-xs text-umich-blue underline hover:no-underline"
            >
              + Add course
            </button>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!major.trim()}
            className="w-full bg-umich-maize text-umich-blue font-bold py-3 rounded-lg hover:brightness-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Start Advising →
          </button>
        </div>
      </div>
    </div>
  )
}
