export interface Course {
  course_id: string
  title: string
  department: string
  credits: number
  description: string
  prerequisites: string[]
  terms: string[]
  difficulty: string
  similarity?: number
}

export interface Message {
  role: "user" | "assistant"
  content: string
}

export interface StudentProfile {
  major: string
  year: string
  completed_courses: string[]
  course_history: { course_id: string; credits: number; grade: string }[]
}

export interface GPAResult {
  gpa: number
  total_credits: number
  total_points: number
}

export interface WhatIfResult {
  current_gpa: number
  projected_gpa: number
  delta: number
  added_credits: number
}
