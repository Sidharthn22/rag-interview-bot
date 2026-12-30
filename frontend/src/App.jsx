import { useState } from 'react'
import { ArrowRight, CheckCircle2, Menu, X } from 'lucide-react'
import HomePage from './pages/HomePage'
import UploadPage from './pages/UploadPage'
import ChoosePage from './pages/ChoosePage'
import ChatPage from './pages/ChatPage'
import MockTestPage from './pages/MockTestPage'
import SummaryPage from './pages/SummaryPage'

export default function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [interviewResults, setInterviewResults] = useState([])

  const navItems = [
    { id: 'upload', label: 'Upload Resume' },
    { id: 'chat', label: 'RAG Chat' },
    { id: 'mock', label: 'Mock Tests' },
    { id: 'summary', label: 'Summary' },
  ]

  const navigate = (tab) => {
    setActiveTab(tab)
    setMobileMenuOpen(false)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7F4] text-[#171717]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-black/15 bg-[#F7F7F4]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <button
            onClick={() => navigate('home')}
            className="font-display text-2xl font-bold tracking-tight uppercase"
          >
            AI PREP.RAG
          </button>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`text-sm font-medium transition hover:opacity-70 ${
                  activeTab === item.id ? 'underline decoration-2 underline-offset-4' : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* CTA + Mobile Menu Button */}
          <div className="flex items-center gap-3">
            {uploadStatus?.status === 'ready' && (
              <span className="hidden items-center gap-1 rounded-full border border-black bg-[#D8FA4A] px-3 py-1 text-xs font-semibold lg:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {uploadStatus.chunks_created} chunks
              </span>
            )}
            <button
              onClick={() => navigate('upload')}
              className="hidden items-center gap-1.5 rounded-lg border-2 border-black bg-[#D8FA4A] px-4 py-2 text-xs font-bold uppercase tracking-wide shadow-[3px_3px_0px_#000] transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#000] active:translate-y-0 md:inline-flex"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg border border-black/20 p-2 md:hidden"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-black/10 bg-[#F7F7F4] px-5 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              <button onClick={() => navigate('home')} className="text-left text-sm font-semibold">
                Home
              </button>
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className="text-left text-sm font-medium"
                >
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => navigate('upload')}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-black bg-[#D8FA4A] px-4 py-2.5 text-sm font-bold shadow-[3px_3px_0px_#000]"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 md:py-12">
        {activeTab === 'home' && <HomePage onNavigate={navigate} />}
        {activeTab === 'upload' && (
          <UploadPage
            uploadStatus={uploadStatus}
            onUploadSuccess={setUploadStatus}
            onNavigate={navigate}
          />
        )}
        {activeTab === 'choose' && (
          <ChoosePage uploadStatus={uploadStatus} onNavigate={navigate} />
        )}
        {activeTab === 'chat' && <ChatPage />}
        {activeTab === 'mock' && (
          <MockTestPage
            onSaveResults={setInterviewResults}
            onNavigate={navigate}
          />
        )}
        {activeTab === 'summary' && (
          <SummaryPage results={interviewResults} onNavigate={navigate} />
        )}
      </main>

      {/* Bottom Strip Footer */}
      <footer className="border-t border-black/15 py-5 text-center text-sm font-semibold text-[#171717]">
        Tailored for Freshers, Interns &amp; Experienced Developers
      </footer>
    </div>
  )
}
