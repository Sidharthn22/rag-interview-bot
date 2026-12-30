import { ArrowRight, Bot, Check, Star } from 'lucide-react'

const WAVE_HEIGHTS = [16, 28, 12, 34, 22, 42, 18, 30, 14, 38, 24, 16, 32, 20, 12, 28, 18]

export default function HomePage({ onNavigate }) {
  return (
    <section className="grid items-center gap-12 lg:grid-cols-12">
      {/* Left Hero Column */}
      <div className="lg:col-span-5">
        <div className="font-display flex flex-col items-start text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-[64px]">
          <p className="titlehover">Ace Every</p>
          <p className="titlehover">Interview with</p>
          <p className="titlehover">RAG</p>
        </div>

        <p className="mt-5 max-w-md text-sm leading-relaxed text-[#3D3D3D] sm:text-base">
          Upload your resume and job description. Get instant RAG doubt clearing, personalized
          mock interviews, and live technical + HR assessments tailored to your level.
        </p>

        {/* CTA + Feature Pills */}
        <div className="mt-7 flex flex-wrap items-start gap-4">
          <button
            onClick={() => onNavigate('upload')}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#D8FA4A] px-6 py-3.5 text-sm font-bold shadow-[4px_4px_0px_#000] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#000] active:translate-y-0"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#24262B] px-3 py-1 text-[11px] font-medium text-white">
                <Star className="h-3 w-3 fill-[#D8FA4A] text-[#D8FA4A]" /> RAG Engine
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#24262B] px-3 py-1 text-[11px] font-medium text-white">
                <Star className="h-3 w-3 fill-[#D8FA4A] text-[#D8FA4A]" /> 30-Question Tests
              </span>
            </div>
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#24262B] px-3 py-1 text-[11px] font-medium text-white">
              <Star className="h-3 w-3 fill-[#D8FA4A] text-[#D8FA4A]" /> Voice &amp; Text Feedback
            </span>
          </div>
        </div>
      </div>

      {/* Right Interactive Visual Mockup */}
      <div className="relative flex min-h-[420px] items-center justify-center lg:col-span-7">
        <div className="pointer-events-none absolute right-6 top-6 h-2.5 w-2.5 rounded-full bg-[#D8FA4A]" />
        <div className="pointer-events-none absolute bottom-10 left-12 h-2 w-2 rounded-full bg-[#B5D630]" />
        <div className="pointer-events-none absolute left-4 top-20 h-3 w-3 rounded-full border border-black/20 bg-white" />

        {/* AI Interviewer Phone Frame */}
        <div className="relative z-10 w-[240px] rounded-[28px] border-[5px] border-[#1F2125] bg-[#1F2125] p-1.5 shadow-[10px_14px_0px_rgba(0,0,0,0.08)] sm:w-[260px]">
          <div className="overflow-hidden rounded-[22px] bg-[#26292E]">
            <div className="flex items-center justify-between px-3.5 py-2.5 text-[10px] font-medium text-white/80">
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              </div>
              <span>AI Interviewer</span>
              <span className="w-6" />
            </div>

            <div className="flex items-center justify-center gap-2 px-3 py-6">
              <div className="flex items-center gap-0.5">
                {WAVE_HEIGHTS.slice(0, 6).map((h, i) => (
                  <span
                    key={i}
                    className="wave-bar w-1 rounded-full bg-[#D8FA4A]"
                    style={{ height: `${h}px`, animationDelay: `${i * 0.12}s` }}
                  />
                ))}
              </div>
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#D8FA4A] bg-white shadow-md">
                <Bot className="h-7 w-7 text-[#1F2125]" />
              </div>
              <div className="flex items-center gap-0.5">
                {WAVE_HEIGHTS.slice(6, 12).map((h, i) => (
                  <span
                    key={i}
                    className="wave-bar w-1 rounded-full bg-[#D8FA4A]"
                    style={{ height: `${h}px`, animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2.5 bg-white p-4">
              <div className="h-2.5 w-4/5 rounded bg-slate-200" />
              <div className="h-2.5 w-full rounded bg-slate-200" />
              <div className="h-2.5 w-3/5 rounded bg-slate-100" />
              <div className="mt-3 h-10 w-full rounded-lg border border-slate-200 bg-slate-50" />
            </div>
          </div>
        </div>

        {/* Floating Card: Resume Context */}
        <div className="animate-float-slow absolute left-0 top-4 z-20 hidden w-40 rounded-xl border border-black/80 bg-white p-3 shadow-[4px_4px_0px_#171717] sm:block">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-black/70">
            Resume Context
          </p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-[#D8FA4A]/70" />
              <div className="h-2 flex-1 rounded bg-slate-200" />
            </div>
            <div className="h-1.5 w-full rounded bg-slate-200" />
            <div className="h-1.5 w-4/5 rounded bg-slate-200" />
          </div>
        </div>

        <div className="absolute left-[156px] top-20 z-20 hidden rounded-md border border-black bg-white px-2 py-1 text-[10px] font-bold shadow-[2px_2px_0px_#000] md:block">
          AI
        </div>

        {/* Floating Card: Technical Round */}
        <div className="animate-float-delayed absolute bottom-6 left-0 z-20 hidden w-60 rounded-xl border border-black/80 bg-white p-3.5 shadow-[5px_5px_0px_#171717] sm:block">
          <div className="flex items-start gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#D8FA4A] text-xs font-bold">
              ?
            </span>
            <div>
              <p className="text-[11px] font-bold text-[#171717]">
                Technical Round: FastAPI &amp; PostgreSQL
              </p>
              <p className="mt-1 text-[11px] leading-snug text-slate-600">
                How do you handle dependency injection in FastAPI?
              </p>
            </div>
          </div>
        </div>

        {/* Floating Card: Audio Enabled Waveform */}
        <div className="animate-float-slow absolute right-0 top-24 z-20 hidden w-56 rounded-xl border border-black/80 bg-[#F2FFC2] p-3 shadow-[4px_4px_0px_#171717] md:block">
          <p className="mb-2 text-[10px] font-bold text-[#171717]">
            AI Mock Interview • Audio Enabled
          </p>
          <div className="flex h-9 items-center justify-center gap-1">
            {WAVE_HEIGHTS.map((h, i) => (
              <span
                key={i}
                className="wave-bar w-1 rounded-full bg-[#688318]"
                style={{ height: `${h * 0.75}px`, animationDelay: `${i * 0.08}s` }}
              />
            ))}
          </div>
        </div>

        {/* Floating Pills */}
        <div className="absolute bottom-4 right-2 z-20 flex flex-col items-end gap-2">
          <span className="rounded-full border border-black bg-white px-3.5 py-1 text-[11px] font-bold shadow-[2px_2px_0px_#000]">
            Score: 9.5/10
          </span>
          <span className="rounded-full border border-black bg-white px-3.5 py-1 text-[11px] font-bold shadow-[2px_2px_0px_#000]">
            20 Tech Qs • 10 HR Qs
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-black bg-[#D8FA4A] px-3.5 py-1 text-[11px] font-bold shadow-[2px_2px_0px_#000]">
            RAG Analysis Complete <Check className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </section>
  )
}
