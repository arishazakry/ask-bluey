import { useEffect, useRef } from "react"
import type { Message } from "../types"
import CourseCard from "./CourseCard"

// Match course IDs like EECS 445, MATH 214, SI 330, STATS 415 etc.
const COURSE_PATTERN = /\b([A-Z]{2,5}\s\d{3,4}[A-Z]?)\b/g

interface AssistantBubbleProps {
  content: string
}

function AssistantBubble({ content }: AssistantBubbleProps) {
  // Split content into segments: text, then potential course cards
  const segments: React.ReactNode[] = []
  const lines = content.split("\n")

  lines.forEach((line, lineIdx) => {
    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    COURSE_PATTERN.lastIndex = 0
    while ((match = COURSE_PATTERN.exec(line)) !== null) {
      const courseId = match[1]
      if (match.index > lastIndex) {
        parts.push(line.slice(lastIndex, match.index))
      }
      parts.push(
        <span key={`${lineIdx}-${match.index}`} className="inline-block align-middle mx-1">
          <CourseCard
            course={{
              course_id: courseId,
              title: "",
              department: "",
              credits: 0,
              description: "",
              prerequisites: [],
              terms: [],
              difficulty: "",
            }}
          />
        </span>
      )
      lastIndex = match.index + match[0].length
    }

    if (lastIndex < line.length) {
      parts.push(line.slice(lastIndex))
    }

    segments.push(
      <span key={lineIdx}>
        {parts}
        {lineIdx < lines.length - 1 && <br />}
      </span>
    )
  })

  return <>{segments}</>
}

interface ChatWindowProps {
  history: Message[]
  loading: boolean
}

export default function ChatWindow({ history, loading }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [history, loading])

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
      {history.length === 0 && (
        <div className="text-center text-gray-400 text-sm mt-12">
          <p className="text-4xl mb-2">🎓</p>
          <p className="font-medium">Ask me anything about your academic path.</p>
          <p>e.g. "What ML courses am I eligible for?" or "What should I take next semester?"</p>
        </div>
      )}

      {history.map((msg, i) => (
        <div
          key={i}
          className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
        >
          {msg.role === "assistant" && (
            <div className="w-7 h-7 rounded-full bg-umich-blue flex items-center justify-center text-umich-maize text-xs font-bold mr-2 mt-0.5 flex-shrink-0">
              M
            </div>
          )}
          <div
            className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-umich-blue text-white rounded-tr-none"
                : "bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm"
            }`}
          >
            {msg.role === "assistant" ? (
              <AssistantBubble content={msg.content} />
            ) : (
              msg.content
            )}
          </div>
        </div>
      ))}

      {loading && (
        <div className="flex justify-start">
          <div className="w-7 h-7 rounded-full bg-umich-blue flex items-center justify-center text-umich-maize text-xs font-bold mr-2 flex-shrink-0">
            M
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
            <span className="flex gap-1 items-center">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
            </span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
