import { useState, type KeyboardEvent } from "react"

interface MessageInputProps {
  onSend: (message: string) => void
  loading: boolean
}

export default function MessageInput({ onSend, loading }: MessageInputProps) {
  const [text, setText] = useState("")

  function handleSend() {
    const trimmed = text.trim()
    if (!trimmed || loading) return
    onSend(trimmed)
    setText("")
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-gray-200 bg-white px-4 py-3">
      <div className="flex gap-2 items-end max-w-3xl mx-auto">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          rows={1}
          placeholder="Ask about courses, prerequisites, GPA…"
          className="flex-1 resize-none border border-gray-300 rounded-xl px-4 py-2.5 text-sm
                     focus:outline-none focus:ring-2 focus:ring-umich-blue
                     disabled:bg-gray-50 disabled:cursor-not-allowed
                     max-h-32 overflow-y-auto leading-relaxed"
          style={{ minHeight: "42px" }}
          onInput={(e) => {
            const el = e.currentTarget
            el.style.height = "auto"
            el.style.height = `${Math.min(el.scrollHeight, 128)}px`
          }}
        />
        <button
          onClick={handleSend}
          disabled={loading || !text.trim()}
          className="bg-umich-blue text-white rounded-xl px-4 py-2.5 text-sm font-medium
                     hover:bg-umich-blue-light transition-colors
                     disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
        >
          {loading ? (
            <span className="flex items-center gap-1">
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            </span>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none"
              viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          )}
        </button>
      </div>
      <p className="text-center text-xs text-gray-400 mt-1.5">
        Press Enter to send · Shift+Enter for new line
      </p>
    </div>
  )
}
