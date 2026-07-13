import React, { useCallback, useState } from 'react'
import { UploadCloud, FileAudio, ClipboardPaste, Mic } from 'lucide-react'
import LiveRecorder from './LiveRecorder.jsx'

export default function UploadArea({ onFileSelected, transcript, setTranscript, mode, setMode }) {
  const [dragActive, setDragActive] = useState(false)
  const [fileName, setFileName] = useState('')

  const handleDrag = useCallback((e, active) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(active)
  }, [])

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)
      const file = e.dataTransfer.files?.[0]
      if (file) {
        setFileName(file.name)
        onFileSelected(file)
      }
    },
    [onFileSelected]
  )

  const handleInputChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      onFileSelected(file)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
      {/* Mode switcher */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setMode('live')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-colors ${
            mode === 'live'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
          }`}
        >
          <Mic size={16} /> Record Live
        </button>
        <button
          onClick={() => setMode('audio')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-colors ${
            mode === 'audio'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
          }`}
        >
          <FileAudio size={16} /> Upload Audio
        </button>
        <button
          onClick={() => setMode('transcript')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition-colors ${
            mode === 'transcript'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
          }`}
        >
          <ClipboardPaste size={16} /> Paste Transcript
        </button>
      </div>

      {mode === 'live' && <LiveRecorder onRecordingComplete={onFileSelected} />}

      {mode === 'audio' && (
        <div
          onDragEnter={(e) => handleDrag(e, true)}
          onDragOver={(e) => handleDrag(e, true)}
          onDragLeave={(e) => handleDrag(e, false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors ${
            dragActive
              ? 'border-primary-500 bg-primary-50 dark:bg-gray-800'
              : 'border-gray-300 dark:border-gray-700'
          }`}
        >
          <UploadCloud className="mx-auto mb-3 text-primary-500" size={36} />
          <p className="text-gray-700 dark:text-gray-300 font-medium">
            Drag & drop an MP3 or WAV file here
          </p>
          <p className="text-sm text-gray-400 mt-1">or</p>
          <label className="inline-block mt-2 cursor-pointer text-primary-600 font-medium hover:underline">
            Browse files
            <input
              type="file"
              accept=".mp3,.wav,.m4a,.mp4,.webm"
              onChange={handleInputChange}
              className="hidden"
            />
          </label>
          {fileName && (
            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              Selected: <span className="font-medium">{fileName}</span>
            </p>
          )}
        </div>
      )}

      {mode === 'transcript' && (
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder={`Paste your conversation here, e.g.\n\nInterviewer: Tell me about yourself...\nYou: So, um, I've been working in...`}
          rows={10}
          className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-4 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
        />
      )}
    </div>
  )
}
