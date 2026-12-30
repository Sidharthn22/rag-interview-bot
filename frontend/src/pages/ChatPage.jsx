import { useState } from 'react'
import axios from 'axios'
import { FileText, Loader2, Send } from 'lucide-react'

const API_BASE = 'http://127.0.0.1:8000'

export default function ChatPage() {
  const [chatQuestion, setChatQuestion] = useState('')
  const [chatHistory, setChatHistory] = useState([])
  const [isChatting, setIsChatting] = useState(false)

  const handleChat = async (e) => {
    e.preventDefault()
    if (!chatQuestion.trim()) return
    const q = chatQuestion
    setChatQuestion('')
    setIsChatting(true)
    try {
      const res = await axios.post(`${API_BASE}/prep-chat`, { question: q })
      setChatHistory((prev) => [
        ...prev,
        { question: q, answer: res.data.answer, sources: res.data.sources || [] },
      ])
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        { question: q, answer: `Error: ${err.message}`, sources: [] },
      ])
    } finally {
      setIsChatting(false)
    }
  }

  return (
    <section className="mx-auto max-w-3xl rounded-2xl border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000] sm:p-8">
      <h2 className="font-display text-3xl font-bold uppercase">RAG Prep Chat</h2>
      <p className="mt-1 mb-5 text-sm text-slate-600">
        Ask questions grounded directly in your resume chunks and job description.
      </p>

      <div className="mb-4 max-h-96 space-y-4 overflow-y-auto rounded-xl border-2 border-black/80 bg-[#F7F7F4] p-4">
        {chatHistory.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Try asking: &quot;What projects or skills are mentioned in my resume?&quot;
          </p>
        ) : (
          chatHistory.map((item, idx) => (
            <div key={idx} className="space-y-2 border-b border-black/10 pb-4 last:border-0">
              <p className="text-sm font-bold">You: {item.question}</p>
              <p className="whitespace-pre-line text-sm text-slate-800">{item.answer}</p>
              {item.sources.length > 0 && (
                <div className="mt-2 rounded-lg border border-black/20 bg-white p-2.5">
                  <p className="mb-1 flex items-center gap-1 text-xs font-bold text-slate-700">
                    <FileText className="h-3 w-3" /> Matched chunks:
                  </p>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {item.sources.map((src, i) => (
                      <li key={i}>• {src}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleChat} className="flex gap-2">
        <input
          type="text"
          value={chatQuestion}
          onChange={(e) => setChatQuestion(e.target.value)}
          placeholder="Ask about your skills, projects, or JD..."
          className="flex-1 rounded-xl border-2 border-black bg-[#F7F7F4] px-4 py-2.5 text-sm focus:outline-none"
        />
        <button
          type="submit"
          disabled={isChatting || !chatQuestion.trim()}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#D8FA4A] px-5 py-2.5 text-sm font-bold shadow-[3px_3px_0px_#000] transition hover:-translate-y-0.5 disabled:opacity-50"
        >
          {isChatting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Send
        </button>
      </form>
    </section>
  )
}
