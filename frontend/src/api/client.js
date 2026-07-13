import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const client = axios.create({ baseURL: API_BASE_URL })

export const uploadAudio = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await client.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data // { transcript, segments }
}

export const analyzeTranscript = async ({ transcript, title, source_type, conversation_mode }) => {
  const { data } = await client.post('/analyze', {
    transcript,
    title,
    source_type,
    conversation_mode,
  })
  return data
}

export const getHistory = async () => {
  const { data } = await client.get('/history')
  return data
}

export const getReportUrl = (analysisId) =>
  `${API_BASE_URL}/report/${analysisId}`

export default client
