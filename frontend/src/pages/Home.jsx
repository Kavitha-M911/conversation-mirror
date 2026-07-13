import React, { useState } from 'react'
import { Loader2, Download, PlayCircle } from 'lucide-react'
import UploadArea from '../components/UploadArea.jsx'
import ScoreCard from '../components/ScoreCard.jsx'
import { SpeakingBalanceChart, MetricsBarChart } from '../components/Charts.jsx'
import FeedbackPanels from '../components/FeedbackPanels.jsx'
import Disclaimer from '../components/Disclaimer.jsx'
import Badges from '../components/Badges.jsx'
import ModeSelector from '../components/ModeSelector.jsx'
import { uploadAudio, analyzeTranscript, getReportUrl } from '../api/client.js'

export default function Home() {
  const [mode, setMode] = useState('live') // 'live' | 'audio' | 'transcript' (input mode)
  const [conversationMode, setConversationMode] = useState('interview') // interview | meeting | presentation | relationship
  const [transcript, setTranscript] = useState('')
  const [audioFile, setAudioFile] = useState(null)
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [analysis, setAnalysis] = useState(null)

  const handleAnalyze = async () => {
    setError('')
    setLoading(true)
    try {
      let finalTranscript = transcript

      if (mode === 'audio' || mode === 'live') {
        if (!audioFile) {
          setError(
            mode === 'live'
              ? 'Please record something first.'
              : 'Please select an audio file first.'
          )
          setLoading(false)
          return
        }
        const { transcript: t } = await uploadAudio(audioFile)
        finalTranscript = t
      }

      if (!finalTranscript || finalTranscript.trim().length < 10) {
        setError('Transcript is too short to analyze.')
        setLoading(false)
        return
      }

      const result = await analyzeTranscript({
        transcript: finalTranscript,
        title: title || 'Untitled Conversation',
        source_type: mode,
        conversation_mode: conversationMode,
      })
      setAnalysis(result)
    } catch (err) {
      console.error(err)
      setError(
        err?.response?.data?.detail || 'Something went wrong while analyzing. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
          Analyze a Conversation
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Upload audio or paste a transcript to get private, constructive feedback
          on your communication style.
        </p>
      </div>

      <div className="mb-6">
        <Disclaimer />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <ModeSelector mode={conversationMode} setMode={setConversationMode} />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Conversation title (e.g. 'Mock Interview - Round 1')"
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <UploadArea
            mode={mode}
            setMode={setMode}
            transcript={transcript}
            setTranscript={setTranscript}
            onFileSelected={setAudioFile}
          />

          {error && (
            <div className="text-sm text-rose-600 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-medium py-3 rounded-xl transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Analyzing...
              </>
            ) : (
              <>
                <PlayCircle size={18} /> Analyze Conversation
              </>
            )}
          </button>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5 h-fit">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            How it works
          </h3>
          <ol className="text-sm text-gray-500 dark:text-gray-400 space-y-2 list-decimal list-inside">
            <li>Record live, upload audio, or paste a transcript</li>
            <li>Audio is transcribed locally via Whisper</li>
            <li>An LLM analyzes tone, clarity, and habits</li>
            <li>Review your private dashboard &amp; download a PDF</li>
          </ol>
        </div>
      </div>

      {analysis && (
        <div className="mt-10 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Results: {analysis.title}
            </h2>
            <a
              href={getReportUrl(analysis.id)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-sm font-medium bg-gray-900 dark:bg-white dark:text-gray-900 text-white px-4 py-2 rounded-xl hover:opacity-90 transition-opacity"
            >
              <Download size={16} /> Download PDF Report
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <ScoreCard label="Communication" score={analysis.communication_score} />
            <ScoreCard label="Confidence" score={analysis.confidence_score} />
            <ScoreCard label="Clarity" score={analysis.clarity_score} />
            <ScoreCard label="Empathy" score={analysis.empathy_score} />
            <ScoreCard label="Professionalism" score={analysis.professionalism_score} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SpeakingBalanceChart balance={analysis.speaking_balance} />
            <MetricsBarChart
              scores={{
                Communication: analysis.communication_score,
                Confidence: analysis.confidence_score,
                Clarity: analysis.clarity_score,
                Empathy: analysis.empathy_score,
                Professionalism: analysis.professionalism_score,
              }}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5 text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analysis.filler_word_count}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Filler Words</p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5 text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analysis.estimated_interruptions}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Interruptions</p>
            </div>
          </div>

          <Badges analysis={analysis} />
          <FeedbackPanels analysis={analysis} />
        </div>
      )}
    </div>
  )
}
