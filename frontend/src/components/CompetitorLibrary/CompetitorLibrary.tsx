import { useState, useEffect } from 'react'
import { fetchCompetitorLibrary, type CompetitorRecord } from '../../api/client'
import LoadingAnimation from '../LoadingAnimation'
import './CompetitorLibrary.css'

function isVideo(url: string): boolean {
  if (!url) return false
  const ext = url.split('?')[0].toLowerCase()
  return ext.endsWith('.mp4') || ext.endsWith('.mov') || ext.endsWith('.webm') || ext.endsWith('.ogg')
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button className={`copy-btn ${copied ? 'copied' : ''}`} onClick={handleCopy} title="Copy prompt">
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}

const CAPTION_COLLAPSE_LENGTH = 100

const KNOWN_FIELDS = new Set(['id', 'createdTime', 'media_url', 'caption', 'cta', 'brandxyz_prompt'])

function formatFieldValue(value: unknown): string {
  if (value == null) return '—'
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) return value.map(formatFieldValue).join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function CompetitorCard({ record, style }: { record: CompetitorRecord; style?: React.CSSProperties }) {
  const [captionExpanded, setCaptionExpanded] = useState(false)
  const video = isVideo(record.media_url)
  const caption = record.caption || ''
  const captionLong = caption.length > CAPTION_COLLAPSE_LENGTH
  const captionDisplay = captionLong && !captionExpanded
    ? caption.slice(0, CAPTION_COLLAPSE_LENGTH) + '…'
    : caption

  const extraFields = Object.entries(record).filter(
    ([key, value]) => !KNOWN_FIELDS.has(key) && value != null && value !== ''
  )

  return (
    <div className="competitor-card" style={style}>
      {record.media_url ? (
        <div className="card-media">
          {video ? (
            <video src={record.media_url} controls muted />
          ) : (
            <img src={record.media_url} alt={caption || 'Competitor ad'} />
          )}
        </div>
      ) : (
        <div className="card-media card-media--empty">No media</div>
      )}
      <div className="card-body">
        {caption && (
          <div className="card-field">
            <span className="card-field-label">Caption</span>
            <p className="card-field-value card-field-value--caption">
              {captionDisplay}
            </p>
            {captionLong && (
              <button
                type="button"
                className="show-more-btn"
                onClick={() => setCaptionExpanded(e => !e)}
              >
                {captionExpanded ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>
        )}
        {record.cta && (
          <div className="card-field">
            <span className="card-field-label">CTA</span>
            <p className="card-field-value card-field-value--cta">{record.cta}</p>
          </div>
        )}
        <div className="card-field card-field--prompt">
          <div className="card-field-header">
            <span className="card-field-label">BrandXYZ Prompt</span>
            {record.brandxyz_prompt ? (
              <CopyButton text={record.brandxyz_prompt} />
            ) : (
              <span className="card-field-empty">—</span>
            )}
          </div>
          <p className="card-field-value card-field-value--prompt">
            {record.brandxyz_prompt || '—'}
          </p>
        </div>
        {extraFields.map(([key, value]) => (
          <div key={key} className="card-field">
            <span className="card-field-label">{key}</span>
            <p className="card-field-value">{formatFieldValue(value)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CompetitorLibrary() {
  const [records, setRecords] = useState<CompetitorRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCompetitorLibrary()
      .then(setRecords)
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="competitor-library competitor-library--state">
        <LoadingAnimation message="Loading competitor library..." variant="dots" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="competitor-library competitor-library--state">
        <p className="state-error">Failed to load competitor library</p>
        <p className="state-detail">{error}</p>
      </div>
    )
  }

  if (records.length === 0) {
    return (
      <div className="competitor-library competitor-library--state">
        <p>No records found in the competitor library.</p>
      </div>
    )
  }

  return (
    <div className="competitor-library">
      <div className="competitor-grid">
        {records.map((record, i) => (
          <CompetitorCard key={record.id} record={record} style={{ animationDelay: `${i * 0.05}s` }} />
        ))}
      </div>
    </div>
  )
}
