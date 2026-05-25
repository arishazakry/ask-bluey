import type { Course, GPAResult, Message, StudentProfile, WhatIfResult } from "./types"

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api"

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`${res.status} ${res.statusText}: ${text}`)
  }
  return res.json() as Promise<T>
}

async function get<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${BASE}${path}`)
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  }
  const res = await fetch(url.toString())
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`${res.status} ${res.statusText}: ${text}`)
  }
  return res.json() as Promise<T>
}

// ----------------------------------------------------------------
// Chat
// ----------------------------------------------------------------
export async function sendMessage(
  message: string,
  profile: StudentProfile,
  history: Message[]
): Promise<string> {
  const data = await post<{ response: string }>("/chat", {
    message,
    profile,
    history,
  })
  return data.response
}

// ----------------------------------------------------------------
// Courses
// ----------------------------------------------------------------
export async function getCourses(department?: string): Promise<Course[]> {
  return get<Course[]>("/courses", department ? { department } : undefined)
}

export async function getEligible(completed: string[]): Promise<Course[]> {
  return post<Course[]>("/courses/eligible", { completed })
}

export async function checkPrereqs(
  courseId: string,
  completed: string[]
): Promise<string[]> {
  const safeId = courseId.replace(/ /g, "_")
  const data = await post<{ course_id: string; missing_prerequisites: string[] }>(
    `/courses/${safeId}/prereqs`,
    { completed }
  )
  return data.missing_prerequisites
}

// ----------------------------------------------------------------
// GPA
// ----------------------------------------------------------------
export async function calculateGPA(
  courses: { course_id: string; credits: number; grade: string }[]
): Promise<GPAResult> {
  return post<GPAResult>("/gpa", { courses })
}

export async function whatIfGPA(
  current: { course_id: string; credits: number; grade: string }[],
  projected: { course_id: string; credits: number; grade: string }[]
): Promise<WhatIfResult> {
  return post<WhatIfResult>("/gpa/whatif", { current, projected })
}

export async function targetGrade(
  current: { course_id: string; credits: number; grade: string }[],
  targetGpa: number,
  upcomingCredits: number
): Promise<string> {
  const data = await post<{ grade_needed: string }>("/gpa/target", {
    current,
    target_gpa: targetGpa,
    upcoming_credits: upcomingCredits,
  })
  return data.grade_needed
}
