import { useState, useEffect } from 'react'
import { uploadFile, generateVideo } from '../../api/client'
import { useReplicateStatus } from '../../hooks/useReplicateStatus'
import ReferenceUpload from '../ReferenceUpload'
import AdTypePresets from '../AdTypePresets'
import LoadingAnimation from '../LoadingAnimation'
import './VideoGenerator.css'

interface VideoGeneratorProps {
  onGenerated: (url: string, prompt?: string) => void
}

const ASPECT_RATIOS = ['auto', '16:9', '4:3', '1:1', '9:16', '3:4', '3:2', '2:3'] as const

export default function VideoGenerator({ onGenerated }: VideoGeneratorProps) {
  const [prompt, setPrompt] = useState('')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [duration, setDuration] = useState(5)
  const [resolution, setResolution] = useState<'720p' | '480p'>('720p')
  const [aspectRatio, setAspectRatio] = useState<string>('auto')
  const [predictionId, setPredictionId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { status, outputUrl } = useReplicateStatus(predictionId)

  const handlePresetSelect = (presetPrompt: string) => setPrompt(presetPrompt)

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Enter a prompt')
      return
    }
    setError(null)
    setPredictionId(null)
    try {
      const res = await generateVideo({
        prompt: prompt.trim(),
        image: imageUrl || undefined,
        video: videoUrl || undefined,
        duration,
        resolution,
        aspect_ratio: aspectRatio,
      })
      setPredictionId(res.prediction_id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed')
    }
  }

  const handleImageUpload = async (file: File) => {
    const { url } = await uploadFile(file)
    setImageUrl(url)
  }

  const handleVideoUpload = async (file: File) => {
    const { url } = await uploadFile(file)
    setVideoUrl(url)
  }

  useEffect(() => {
    if (outputUrl) onGenerated(outputUrl, prompt)
  }, [outputUrl]) // eslint-disable-line react-hooks/exhaustive-deps

  const isGenerating = predictionId && !outputUrl && !['failed', 'canceled'].includes(status)

  return (
    <div className="video-generator">
      <AdTypePresets onSelect={handlePresetSelect} />
      <div className="generator-form">
        <div className="form-group">
          <label htmlFor="video-prompt">Prompt</label>
          <textarea
            id="video-prompt"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Describe the video you want to create..."
            rows={3}
          />
        </div>
        <div className="form-group">
          <label>Reference Image (optional, image-to-video)</label>
          <ReferenceUpload
            accept="image/*"
            onUpload={handleImageUpload}
            onClear={() => setImageUrl(null)}
            currentUrl={imageUrl}
          />
        </div>
        <div className="form-group">
          <label>Reference Video (optional, video editing)</label>
          <ReferenceUpload
            accept="video/*"
            onUpload={handleVideoUpload}
            onClear={() => setVideoUrl(null)}
            currentUrl={videoUrl}
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Duration</label>
            <select value={duration} onChange={e => setDuration(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(n => (
                <option key={n} value={n}>{n}s</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Resolution</label>
            <select value={resolution} onChange={e => setResolution(e.target.value as '720p' | '480p')}>
              <option value="720p">720p</option>
              <option value="480p">480p</option>
            </select>
          </div>
          <div className="form-group">
            <label>Aspect Ratio</label>
            <select value={aspectRatio} onChange={e => setAspectRatio(e.target.value)}>
              {ASPECT_RATIOS.map(ar => (
                <option key={ar} value={ar}>{ar}</option>
              ))}
            </select>
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="generate-btn" onClick={handleGenerate} disabled={Boolean(isGenerating)}>
          {isGenerating ? `Generating... (${status})` : 'Generate Video'}
        </button>
      </div>
      {isGenerating && (
        <div className="generator-loading">
          <LoadingAnimation message={`Generating video... (${status || 'starting'})`} variant="sparkle" />
        </div>
      )}
      {outputUrl && (
        <div className="results">
          <h3>Generated Video</h3>
          <div className="video-result">
            <video src={outputUrl} controls />
            <a href={outputUrl} target="_blank" rel="noopener noreferrer" className="download-link">Download</a>
          </div>
        </div>
      )}
    </div>
  )
}
