import { useState } from "react"
import { Link } from "react-router-dom"
import ProfileSetup from "../components/ProfileSetup"
import ChatWindow from "../components/ChatWindow"
import MessageInput from "../components/MessageInput"
import { sendMessage } from "../api"
import type { Message, StudentProfile } from "../types"

export default function Chat() {
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [history, setHistory] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  if (!profile) {
    return <ProfileSetup onSubmit={setProfile} />
  }

  async function handleSend(message: string) {
    if (loading) return
    const userMsg: Message = { role: "user", content: message }
    setHistory((prev) => [...prev, userMsg])
    setLoading(true)

    try {
      // Pass raw history (not augmented) to keep context clean
      const reply = await sendMessage(message, profile!, history)
      const assistantMsg: Message = { role: "assistant", content: reply }
      setHistory((prev) => [...prev, assistantMsg])
    } catch (err) {
      const errMsg: Message = {
        role: "assistant",
        content: "Sorry, I ran into an error. Please try again.",
      }
      setHistory((prev) => [...prev, errMsg])
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Top nav */}
      <header className="bg-umich-blue text-white px-4 py-3 flex items-center justify-between flex-shrink-0 shadow-md">
        <div className="flex items-center gap-2">
          <span className="bg-umich-maize text-umich-blue font-bold text-sm px-2 py-0.5 rounded">M</span>
          <span className="font-semibold text-sm">UMich AI Adviser</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-xs text-blue-200">
            {profile.major} · {profile.year}
          </div>
          <Link
            to="/gpa"
            className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
          >
            GPA Calculator
          </Link>
          <button
            onClick={() => {
              setProfile(null)
              setHistory([])
            }}
            className="text-xs text-blue-300 hover:text-white transition-colors"
          >
            Change Profile
          </button>
        </div>
      </header>

      <ChatWindow history={history} loading={loading} />
      <MessageInput onSend={handleSend} loading={loading} />
    </div>
  )
}
