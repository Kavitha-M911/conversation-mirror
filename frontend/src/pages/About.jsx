import React, { useState } from 'react'
import { Mic2, ShieldCheck, Sparkles, PlayCircle } from 'lucide-react'

export default function About() {
  const [videoError, setVideoError] = useState(false)

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="glass rounded-3xl p-8 gradient-bg">
        <Mic2 className="text-primary-600 mb-4" size={32} />
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
          About Conversation Mirror
        </h1>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
          Conversation Mirror is an AI communication coach built to help students, job
          seekers, professionals, and teams become more self-aware speakers. Paste a
          transcript or upload a recording of an interview, meeting, presentation, or
          everyday conversation, and get structured, private feedback on how you come
          across — not just what you said.
        </p>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
          Everything runs against your own data: transcripts and audio are processed to
          generate a report and are not shared publicly. You control what you upload and
          can revisit past analyses to see how you're improving.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex gap-3">
            <Sparkles className="text-primary-500 shrink-0" size={20} />
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Powered by Whisper for transcription and an LLM (Gemini/OpenAI) for
              structured, contextual feedback across four conversation modes.
            </p>
          </div>
          <div className="flex gap-3">
            <ShieldCheck className="text-primary-500 shrink-0" size={20} />
            <p className="text-sm text-gray-600 dark:text-gray-300">
              All scores are AI-generated estimates meant to prompt reflection, not
              clinical or objective judgments of you as a communicator.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-center gap-2 mb-4">
          <PlayCircle className="text-primary-600" size={20} />
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Watch a 2-Minute Demo
          </h2>
        </div>

        {!videoError ? (
          <video
            controls
            className="w-full rounded-xl bg-black"
            poster="/demo-poster.jpg"
            onError={() => setVideoError(true)}
          >
            <source src="/demo-video.mp4" type="video/mp4" />
          </video>
        ) : (
          <div className="aspect-video w-full rounded-xl bg-gray-100 dark:bg-gray-800 flex flex-col items-center justify-center text-center p-6">
            <PlayCircle className="text-gray-300 dark:text-gray-600 mb-3" size={40} />
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
              No demo video added yet. Drop an MP4 file named{' '}
              <code className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-xs">
                demo-video.mp4
              </code>{' '}
              into <code className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-xs">frontend/public/</code>{' '}
              and it will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}