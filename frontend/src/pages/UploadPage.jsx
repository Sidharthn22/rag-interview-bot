import { useState } from 'react'
import axios from 'axios'
import { Loader2, Upload } from 'lucide-react'

const API_BASE = 'http://127.0.0.1:8000'

export default function UploadPage({ uploadStatus, onUploadSuccess, onNavigate }) {
  const [resumeFile, setResumeFile] = useState(null)
  const [jdText, setJdText] = useState('')
  const [level, setLevel] = useState('Fresher')
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState(null)

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!resumeFile) return
    setIsUploading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('resume', resumeFile)
      formData.append('jd_text', jdText)
      formData.append('level', level)
      const res = await axios.post(`${API_BASE}/upload`, formData)
      onUploadSuccess(res.data)
      onNavigate('choose')
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl rounded-2xl border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000] sm:p-8">
      <h2 className="font-display text-3xl font-bold uppercase">Upload Resume &amp; JD</h2>
      <p className="mt-1 mb-6 text-sm text-slate-600">
        Index your resume PDF and optional job description into FAISS.
      </p>

      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Resume (PDF)</label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            className="block w-full rounded-lg border-2 border-black/80 bg-[#F7F7F4] p-2.5 text-sm file:mr-4 file:rounded-md file:border file:border-black file:bg-[#D8FA4A] file:px-3 file:py-1 file:text-xs file:font-bold"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold">Experience Level</label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full rounded-lg border-2 border-black/80 bg-[#F7F7F4] p-2.5 text-sm focus:outline-none"
          >
            <option value="Fresher">Fresher</option>
            <option value="Mid-Level">Mid-Level</option>
            <option value="Senior">Senior</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold">
            Job Description (Optional)
          </label>
          <textarea
            rows={4}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the target job description here..."
            className="w-full rounded-lg border-2 border-black/80 bg-[#F7F7F4] p-3 text-sm focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={!resumeFile || isUploading}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#D8FA4A] px-6 py-3 text-sm font-bold shadow-[4px_4px_0px_#000] transition hover:-translate-y-0.5 disabled:opacity-50"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {isUploading ? 'Indexing...' : 'Upload & Index'}
        </button>
      </form>

      {error && (
        <div className="mt-5 rounded-xl border-2 border-black bg-red-100 p-4 text-sm font-medium text-red-900">
          Error: {error}
        </div>
      )}

      {uploadStatus?.status === 'ready' && !error && (
        <div className="mt-5 rounded-xl border-2 border-black bg-[#F2FFC2] p-4 text-sm font-medium">
          Currently indexed: <strong>{uploadStatus.chunks_created}</strong> chunks ({uploadStatus.level}).
        </div>
      )}
    </section>
  )
}
