import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'

export default function SummaryPage({ results = [], onNavigate }) {
  const totalScore = results.reduce((sum, item) => sum + Number(item.score || 0), 0)
  const maxScore = results.length * 10
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      {/* Score Overview Card */}
      <div className="rounded-2xl border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000] sm:p-8">
        <h2 className="font-display text-3xl font-bold uppercase sm:text-4xl">
          Interview Summary
        </h2>

        {results.length === 0 ? (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-slate-600">
              No answers recorded yet. Complete at least one question in the AI Mock Interview to
              see your score, answers, and AI suggestions here.
            </p>
            <button
              onClick={() => onNavigate('mock')}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#D8FA4A] px-5 py-2.5 text-sm font-bold shadow-[3px_3px_0px_#000] transition hover:-translate-y-0.5"
            >
              Start AI Mock Interview
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <div className="rounded-xl border-2 border-black bg-[#D8FA4A] px-5 py-3 shadow-[3px_3px_0px_#000]">
              <p className="text-[11px] font-bold uppercase">Total Score</p>
              <p className="font-display text-3xl font-bold">
                {totalScore} / {maxScore}
              </p>
            </div>
            <div className="rounded-xl border-2 border-black bg-[#F7F7F4] px-5 py-3">
              <p className="text-[11px] font-bold uppercase text-slate-600">Accuracy</p>
              <p className="font-display text-3xl font-bold">{percentage}%</p>
            </div>
            <div className="rounded-xl border-2 border-black bg-[#F7F7F4] px-5 py-3">
              <p className="text-[11px] font-bold uppercase text-slate-600">Answered</p>
              <p className="font-display text-3xl font-bold">{results.length} Qs</p>
            </div>
          </div>
        )}
      </div>

      {/* Detailed Question-by-Question Review */}
      {results.length > 0 && (
        <div className="space-y-5">
          {results.map((item, idx) => (
            <article
              key={idx}
              className="rounded-2xl border-2 border-black bg-white p-6 shadow-[5px_5px_0px_#000]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-black bg-[#D8FA4A] px-3 py-0.5 text-[11px] font-bold uppercase">
                    {item.type} • Q{idx + 1}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-black bg-white px-3 py-1 text-xs font-bold shadow-[2px_2px_0px_#000]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Score: {item.score} / 10
                </span>
              </div>

              <h3 className="mt-3 text-lg font-bold text-[#171717]">{item.question}</h3>

              <div className="mt-4 rounded-xl border border-black/20 bg-[#F7F7F4] p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Your Answer</p>
                <p className="mt-1 whitespace-pre-line text-sm text-[#171717]">
                  {item.user_answer}
                </p>
              </div>

              {item.feedback && (
                <div className="mt-3 rounded-xl border border-black/20 bg-white p-4">
                  <p className="text-xs font-bold uppercase text-slate-600">Feedback</p>
                  <p className="mt-1 text-sm text-slate-800">{item.feedback}</p>
                </div>
              )}

              {item.better_answer && (
                <div className="mt-3 rounded-xl border-2 border-black bg-[#F2FFC2] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Suggestion to Make It Better
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm text-[#171717]">
                    {item.better_answer}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
