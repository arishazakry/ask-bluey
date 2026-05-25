import { useState } from "react"
import { Link } from "react-router-dom"
import CourseGradeTable, { type CourseRow } from "../components/CourseGradeTable"
import WhatIfPanel from "../components/WhatIfPanel"
import TargetGradePanel from "../components/TargetGradePanel"
import type { GPAResult } from "../types"

export default function GPA() {
  const [courseRows, setCourseRows] = useState<CourseRow[]>([
    { course_id: "", credits: 4, grade: "A" },
  ])
  const [gpaResult, setGpaResult] = useState<GPAResult | null>(null)
  const [activeTab, setActiveTab] = useState<"whatif" | "target">("whatif")

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-umich-blue text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <span className="bg-umich-maize text-umich-blue font-bold text-sm px-2 py-0.5 rounded">M</span>
          <span className="font-semibold">GPA Calculator</span>
        </div>
        <Link
          to="/"
          className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
        >
          ← Back to Chat
        </Link>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Course History */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-umich-blue">Course History</h2>
            {gpaResult && (
              <div className="text-right">
                <p className="text-2xl font-bold text-umich-blue">{gpaResult.gpa.toFixed(3)}</p>
                <p className="text-xs text-gray-500">{gpaResult.total_credits} credits</p>
              </div>
            )}
          </div>
          <CourseGradeTable
            rows={courseRows}
            onChange={setCourseRows}
            onGpaChange={setGpaResult}
          />
        </div>

        {/* Right: What-If / Target tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setActiveTab("whatif")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === "whatif"
                  ? "bg-umich-blue text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              What-If
            </button>
            <button
              onClick={() => setActiveTab("target")}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === "target"
                  ? "bg-umich-blue text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Target Grade
            </button>
          </div>

          {activeTab === "whatif" && <WhatIfPanel current={courseRows} />}
          {activeTab === "target" && <TargetGradePanel current={courseRows} />}
        </div>
      </div>
    </div>
  )
}
