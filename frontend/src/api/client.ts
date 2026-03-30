const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api'

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || res.statusText)
  }
  return res.json()
}

export async function uploadFile(file: File): Promise<{ url: string; filename: string }> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || res.statusText)
  }
  return res.json()
}

export interface ImageGenerateRequest {
  prompt: string
  aspect_ratio?: string
  image?: string  // optional image URL for edit mode
}

export interface ImageGenerateResponse {
  urls: string[]
  status: string
}

export async function generateImages(
  body: ImageGenerateRequest
): Promise<ImageGenerateResponse> {
  return request<ImageGenerateResponse>('/images/generate', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export interface VideoGenerateRequest {
  prompt: string
  image?: string
  video?: string
  duration?: number
  resolution?: string
  aspect_ratio?: string
}

export interface VideoGenerateResponse {
  prediction_id: string
  status: string
  output_url?: string
}

export async function generateVideo(
  body: VideoGenerateRequest
): Promise<VideoGenerateResponse> {
  return request<VideoGenerateResponse>('/videos/generate', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export interface CompetitorRecord {
  id: string
  createdTime?: string
  media_url: string
  caption: string
  cta: string
  brandxyz_prompt: string
  [key: string]: unknown  // All other Airtable columns
}

export async function fetchCompetitorLibrary(): Promise<CompetitorRecord[]> {
  return request<CompetitorRecord[]>('/competitor-library')
}

export interface PredictionStatus {
  id: string
  status: string
  output_url?: string
}

export async function getVideoStatus(
  predictionId: string
): Promise<PredictionStatus> {
  return request<PredictionStatus>(`/videos/${predictionId}`)
}
