import { useState } from 'react'
import { uploadFile, generateImages } from '../../api/client'
import ReferenceUpload from '../ReferenceUpload'
import AdTypePresets from '../AdTypePresets'
import LoadingAnimation from '../LoadingAnimation'
import './ImageGenerator.css'

interface ImageGeneratorProps {
  onGenerated: (urls: string[], prompt?: string) => void
}

export default function ImageGenerator({ onGenerated }: ImageGeneratorProps) {
  const [prompt, setPrompt] = useState('')
  const [aspectRatio, setAspectRatio] = useState('1:1')
  const [imageUrl, setImageUrl] = useState<string | null>(null)         // Azure blob URL (sent to API)
  const [imagePreview, setImagePreview] = useState<string | null>(null) // local objectURL (display only)
  const [imageUploading, setImageUploading] = useState(false)           // Azure upload in progress
  const [imageUploadError, setImageUploadError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resultUrls, setResultUrls] = useState<string[]>([])

  const handlePresetSelect = (presetPrompt: string) => setPrompt(presetPrompt)

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Enter a prompt')
      return
    }
    setLoading(true)
    setError(null)
    setResultUrls([])
    try {
      const res = await generateImages({
        prompt: prompt.trim(),
        aspect_ratio: aspectRatio,
        image: imageUrl ?? undefined,
      })
      setResultUrls(res.urls)
      onGenerated(res.urls, prompt.trim())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (file: File) => {
    const localPreview = URL.createObjectURL(file)
    setImagePreview(localPreview)
    setImageUrl(null)
    setImageUploading(true)
    setImageUploadError(null)
    try {
      const { url } = await uploadFile(file)
      setImageUrl(url)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Upload failed'
      setImageUploadError(msg)
      URL.revokeObjectURL(localPreview)
      setImagePreview(null)
    } finally {
      setImageUploading(false)
    }
  }

  const handleClearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageUrl(null)
    setImagePreview(null)
    setImageUploading(false)
    setImageUploadError(null)
  }

  return (
    <div className="image-generator">
      <AdTypePresets onSelect={handlePresetSelect} />
      <div className="generator-form">
        <div className="form-group">
          <label htmlFor="prompt">Prompt</label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Describe the image you want to create..."
            rows={3}
          />
        </div>
        <div className="form-group">
          <label htmlFor="aspect">Aspect Ratio</label>
          <select
            id="aspect"
            value={aspectRatio}
            onChange={e => setAspectRatio(e.target.value)}
          >
            <option value="1:1">1:1 (Square)</option>
            <option value="3:4">3:4 (Portrait)</option>
            <option value="9:16">9:16 (Story)</option>
            <option value="4:3">4:3</option>
            <option value="3:2">3:2</option>
            <option value="2:3">2:3</option>
            <option value="16:9">16:9 (Landscape)</option>
            <option value="2:1">2:1 (Wide)</option>
            <option value="1:2">1:2 (Tall)</option>
            <option value="19.5:9">19.5:9 (Phone)</option>
            <option value="9:19.5">9:19.5 (Phone Portrait)</option>
            <option value="20:9">20:9</option>
            <option value="9:20">9:20</option>
            <option value="auto">Auto</option>
          </select>
        </div>
        <div className="form-group">
          <label>Reference / Edit Image (optional)</label>
          <p className="field-hint">Upload an image to edit it with your prompt instead of generating from scratch.</p>
          <ReferenceUpload
            accept="image/jpeg,image/png,image/webp"
            onUpload={handleUpload}
            onClear={handleClearImage}
            currentUrl={imagePreview}
          />
          {imageUploading && (
            <p className="upload-status">Uploading to cloud storage...</p>
          )}
          {imageUploadError && (
            <p className="error">Upload failed: {imageUploadError}</p>
          )}
          {imageUrl && !imageUploading && (
            <p className="upload-status upload-status--ready">Image ready</p>
          )}
        </div>
        {error && <p className="error">{error}</p>}
        <button
          className="generate-btn"
          onClick={handleGenerate}
          disabled={loading || imageUploading}
        >
          {loading ? 'Generating...' : imageUploading ? 'Waiting for upload...' : imageUrl ? 'Edit Image' : 'Generate Image'}
        </button>
      </div>
      {loading && (
        <div className="generator-loading">
          <LoadingAnimation message="Creating your image..." variant="pulse" />
        </div>
      )}
      {resultUrls.length > 0 && !loading && (
        <div className="results">
          <h3>{imageUrl ? 'Edited Image' : 'Generated Image'}</h3>
          <div className="result-grid">
            {resultUrls.map((url, i) => (
              <div key={i} className="result-item">
                <img src={url} alt={`Generated ${i + 1}`} />
                <a href={url} target="_blank" rel="noopener noreferrer" className="download-link">
                  Open
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
