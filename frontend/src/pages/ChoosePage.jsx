import { ArrowRight, CheckCircle2, FileText, HelpCircle } from 'lucide-react'

export default function ChoosePage({ uploadStatus, onNavigate }) {
  return (
    <section className="mx-auto max-w-3xl rounded-2xl border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000] sm:p-10">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-black bg-[#D8FA4A] px-3 py-1 text-xs font-bold">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Resume Indexed ({uploadStatus?.chunks_created ?? 0} chunks)
        </span>
        <h2 className="font-display mt-3 text-3xl font-bold uppercase sm:text-4xl">
          What would you like to do next?
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Your resume is ready for {uploadStatus?.level || 'your'} level. Pick a mode below.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <button
          onClick={() => onNavigate('chat')}
          className="group flex flex-col justify-between rounded-2xl border-2 border-black bg-[#F7F7F4] p-6 text-left shadow-[4px_4px_0px_#000] transition hover:-translate-y-1 hover:bg-[#D8FA4A] hover:shadow-[6px_6px_0px_#000]"
        >
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-black bg-white">
              <FileText className="h-5 w-5" />
            </span>
            <h3 className="font-display mt-4 text-2xl font-bold uppercase">RAG Prep Chat</h3>
            <p className="mt-2 text-sm text-slate-700">
              Ask questions about your resume, skills, projects, and job description match with
              cited chunks.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold">
            Open RAG Chat
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </button>

        <button
          onClick={() => onNavigate('mock')}
          className="group flex flex-col justify-between rounded-2xl border-2 border-black bg-[#F7F7F4] p-6 text-left shadow-[4px_4px_0px_#000] transition hover:-translate-y-1 hover:bg-[#D8FA4A] hover:shadow-[6px_6px_0px_#000]"
        >
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-black bg-white">
              <HelpCircle className="h-5 w-5" />
            </span>
            <h3 className="font-display mt-4 text-2xl font-bold uppercase">Mock Tests</h3>
            <p className="mt-2 text-sm text-slate-700">
              Generate tailored technical and HR questions, submit your answers, and get scored
              feedback.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold">
            Start Mock Test
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </button>
      </div>

      <button
        onClick={() => onNavigate('upload')}
        className="mt-6 text-xs font-semibold underline decoration-2 underline-offset-4 hover:opacity-70"
      >
        Upload a different resume
      </button>
    </section>
  )
}
