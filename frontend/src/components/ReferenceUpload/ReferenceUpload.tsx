import { useState, useRef } from 'react'
import './ReferenceUpload.css'

interface ReferenceUploadProps {
  accept?: string
  onUpload: (file: File) => void | Promise<void>
  onClear: () => void
  currentUrl: string | null
}

export default function ReferenceUpload({
  accept = 'image/*',
  onUpload,
  onClear,
  currentUrl,
}: ReferenceUploadProps) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File | null) => {
    if (!file) return
    setUploading(true)
    try {
      await onUpload(file)
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = () => {
    setDragging(false)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  const handleClick = () => inputRef.current?.click()

  if (currentUrl) {
    return (
      <div className="reference-upload reference-upload--has-file">
        <div className="preview">
          {accept.includes('image') ? (
            <img src={currentUrl} alt="Reference" />
          ) : (
            <span>File uploaded</span>
          )}
        </div>
        <button type="button" className="clear-btn" onClick={onClear}>
          Remove
        </button>
      </div>
    )
  }

  return (
    <div
      className={`reference-upload ${dragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden-input"
      />
      {uploading ? (
        <span>Uploading...</span>
      ) : (
        <span>Drop file here or click to upload</span>
      )}
    </div>
  )
}
