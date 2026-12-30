import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import {
  ArrowRight,
  HelpCircle,
  Loader2,
  Mic,
  MicOff,
  Timer,
  Volume2,
} from 'lucide-react'

const API_BASE = 'http://127.0.0.1:8000'
const PREP_SECONDS = 5 // countdown after AI finishes reading the question

export default function MockTestPage({ onSaveResults, onNavigate }) {
  const [questions, setQuestions] = useState([]) // [{ type: 'Technical'|'HR', text: '...' }]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)

  // Phases: 'idle' | 'speaking' | 'countdown' | 'listening' | 'grading' | 'review'
  const [phase, setPhase] = useState('idle')
  const [countdown, setCountdown] = useState(PREP_SECONDS)
  const [transcript, setTranscript] = useState('')
  const [results, setResults] = useState([])
  const [voiceError, setVoiceError] = useState(null)

  const recognitionRef = useRef(null)
  const timerRef = useRef(null)

  const currentQuestion = questions[currentIndex]

  // Cleanup speech and timers on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel()
      clearInterval(timerRef.current)
      recognitionRef.current?.stop()
    }
  }, [])

  // Step 1: Fetch questions from backend
  const handleGenerateQuestions = async () => {
    window.speechSynthesis?.cancel()
    clearInterval(timerRef.current)
    recognitionRef.current?.stop()

    setIsGenerating(true)
    setVoiceError(null)
    setResults([])
    onSaveResults?.([])

    try {
      const res = await axios.post(`${API_BASE}/generate-questions`)
      const tech = (res.data.technical_questions || []).map((q) => ({
        type: 'Technical',
        text: q,
      }))
      const hr = (res.data.hr_questions || []).map((q) => ({
        type: 'HR',
        text: q,
      }))
      const combined = [...tech, ...hr]

      if (!combined.length) {
        alert('No questions returned. Make sure your resume is uploaded first.')
        return
      }

      setQuestions(combined)
      setCurrentIndex(0)
      setTranscript('')
      startQuestionFlow(combined[0].text)
    } catch (err) {
      alert(`Failed to generate questions: ${err.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // Step 2: Read the question aloud
  const startQuestionFlow = (questionText) => {
    window.speechSynthesis?.cancel()
    clearInterval(timerRef.current)
    recognitionRef.current?.stop()
    setTranscript('')
    setVoiceError(null)

    if (!('speechSynthesis' in window)) {
      startCountdown()
      return
    }

    setPhase('speaking')
    const utterance = new SpeechSynthesisUtterance(questionText)
    utterance.rate = 0.95
    utterance.onend = () => startCountdown()
    utterance.onerror = () => startCountdown()
    window.speechSynthesis.speak(utterance)
  }

  // Step 3: Start prep countdown after reading
  const startCountdown = () => {
    setPhase('countdown')
    setCountdown(PREP_SECONDS)
    clearInterval(timerRef.current)

    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          startListening()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  // Step 4: Turn on mic and convert voice to text
  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setVoiceError(
        'Voice recognition is not supported in this browser. Please use Chrome or Edge, or type your answer below.'
      )
      setPhase('listening')
      return
    }

    setPhase('listening')
    setVoiceError(null)

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.continuous = true
    recognition.interimResults = true

    let finalTranscript = ''

    recognition.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += piece + ' '
        } else {
          interim += piece
        }
      }
      setTranscript((finalTranscript + interim).trim())
    }

    recognition.onerror = (event) => {
      setVoiceError(`Microphone error: ${event.error}. You can still type your answer below.`)
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      // ignore if already started
    }
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
  }

  // Step 5: Grade the captured answer via FastAPI
  const handleSubmitAnswer = async () => {
    stopListening()
    if (!currentQuestion || !transcript.trim()) return

    setPhase('grading')
    try {
      const res = await axios.post(`${API_BASE}/grade-answer`, {
        question: currentQuestion.text,
        user_answer: transcript.trim(),
      })

      const entry = {
        type: currentQuestion.type,
        question: currentQuestion.text,
        user_answer: transcript.trim(),
        score: res.data.score ?? 0,
        feedback: res.data.feedback || '',
        better_answer: res.data.better_answer || '',
      }

      const updated = [...results, entry]
      setResults(updated)
      onSaveResults?.(updated)
      setPhase('review')
    } catch (err) {
      alert(`Failed to grade answer: ${err.message}`)
      setPhase('listening')
    }
  }

  const handleNext = () => {
    const nextIdx = currentIndex + 1
    if (nextIdx < questions.length) {
      setCurrentIndex(nextIdx)
      startQuestionFlow(questions[nextIdx].text)
    } else {
      onNavigate('summary')
    }
  }

  const handleFinishEarly = () => {
    window.speechSynthesis?.cancel()
    clearInterval(timerRef.current)
    recognitionRef.current?.stop()
    onNavigate('summary')
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      {/* Header Card */}
      <div className="rounded-2xl border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold uppercase sm:text-4xl">
              AI Mock Interview
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Click generate to start a voice-guided interview tailored to your resume.
            </p>
          </div>
          <button
            onClick={handleGenerateQuestions}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#D8FA4A] px-5 py-2.5 text-sm font-bold shadow-[3px_3px_0px_#000] transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <HelpCircle className="h-4 w-4" />
            )}
            {isGenerating ? 'Generating...' : 'Generate Questions'}
          </button>
        </div>
      </div>

      {/* Active Question Card — ONLY appears after Generate Questions is clicked */}
      {currentQuestion && phase !== 'idle' && (
        <div className="rounded-2xl border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000] sm:p-8">
          {/* Progress & Badges */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-black bg-[#D8FA4A] px-3 py-1 text-xs font-bold uppercase">
                {currentQuestion.type}
              </span>
              <span className="text-xs font-bold text-slate-600">
                Question {currentIndex + 1} of {questions.length}
              </span>
            </div>

            {results.length > 0 && (
              <button
                onClick={handleFinishEarly}
                className="text-xs font-bold underline decoration-2 underline-offset-4 hover:opacity-70"
              >
                Finish &amp; View Summary ({results.length} answered)
              </button>
            )}
          </div>

          {/* Question Text */}
          <h3 className="text-xl font-bold leading-snug text-[#171717] sm:text-2xl">
            {currentQuestion.text}
          </h3>

          {/* Status Banner */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {phase === 'speaking' && (
              <span className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#F2FFC2] px-4 py-2 text-sm font-bold">
                <Volume2 className="h-4 w-4 animate-pulse" />
                AI is reading the question...
              </span>
            )}

            {phase === 'countdown' && (
              <span className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#D8FA4A] px-4 py-2 text-sm font-bold">
                <Timer className="h-4 w-4" />
                Get ready! Speaking starts in {countdown}s...
              </span>
            )}

            {phase === 'listening' && (
              <span className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-red-100 px-4 py-2 text-sm font-bold text-red-900">
                <Mic className="h-4 w-4 animate-pulse" />
                Listening... Speak your answer now
              </span>
            )}

            {phase === 'grading' && (
              <span className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#F7F7F4] px-4 py-2 text-sm font-bold">
                <Loader2 className="h-4 w-4 animate-spin" />
                Grading your answer...
              </span>
            )}

            {(phase === 'countdown' || phase === 'listening') && (
              <button
                onClick={() => startQuestionFlow(currentQuestion.text)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-black/30 bg-[#F7F7F4] px-3 py-2 text-xs font-semibold hover:border-black"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Replay Question
              </button>
            )}
          </div>

          {voiceError && (
            <p className="mt-3 rounded-lg border border-black/20 bg-amber-50 p-2.5 text-xs font-medium text-amber-900">
              {voiceError}
            </p>
          )}

          {/* Voice Transcript Box (editable fallback) */}
          {phase !== 'review' && (
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
                  Your Answer (Voice to Text)
                </label>
                <textarea
                  rows={5}
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Your spoken answer will appear here as text..."
                  className="w-full rounded-xl border-2 border-black/80 bg-[#F7F7F4] p-3 text-sm focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {phase === 'listening' && (
                  <button
                    onClick={stopListening}
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-white px-4 py-2.5 text-sm font-bold shadow-[3px_3px_0px_#000] transition hover:-translate-y-0.5"
                  >
                    <MicOff className="h-4 w-4" />
                    Stop Mic
                  </button>
                )}

                <button
                  onClick={handleSubmitAnswer}
                  disabled={!transcript.trim() || phase === 'grading'}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#D8FA4A] px-6 py-2.5 text-sm font-bold shadow-[3px_3px_0px_#000] transition hover:-translate-y-0.5 disabled:opacity-50"
                >
                  Submit &amp; Grade Answer
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Quick Confirmation After Grading */}
          {phase === 'review' && results.length > 0 && (
            <div className="mt-6 rounded-xl border-2 border-black bg-[#F2FFC2] p-4">
              <p className="text-sm font-bold">
                Answer saved! You can view your full score and AI suggestion in the Summary page.
              </p>
              <button
                onClick={handleNext}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#D8FA4A] px-5 py-2.5 text-sm font-bold shadow-[3px_3px_0px_#000] transition hover:-translate-y-0.5"
              >
                {currentIndex + 1 < questions.length
                  ? 'Next Question'
                  : 'Finish & View Summary'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
