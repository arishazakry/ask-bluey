import { BrowserRouter, Routes, Route } from "react-router-dom"
import Chat from "./pages/Chat"
import GPA from "./pages/GPA"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Chat />} />
        <Route path="/gpa" element={<GPA />} />
      </Routes>
    </BrowserRouter>
  )
}
