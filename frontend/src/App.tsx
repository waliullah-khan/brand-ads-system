import { useState, useEffect } from 'react'
import ImageGenerator from './components/ImageGenerator'
import VideoGenerator from './components/VideoGenerator'
import ContentGallery from './components/ContentGallery'
import CompetitorLibrary from './components/CompetitorLibrary'
import './App.css'

const GALLERY_STORAGE_KEY = 'brandxyz-gallery-items'

type GalleryItem = { type: 'image' | 'video'; url: string; prompt?: string }
type Tab = 'image' | 'video' | 'gallery' | 'competitor'

function loadGalleryFromStorage(): GalleryItem[] {
  try {
    const raw = localStorage.getItem(GALLERY_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('image')
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(loadGalleryFromStorage)

  useEffect(() => {
    localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(galleryItems))
  }, [galleryItems])

  const addToGallery = (type: 'image' | 'video', url: string, prompt?: string) => {
    setGalleryItems(prev => [...prev, { type, url, prompt }])
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>BrandXYZ</h1>
        <p className="tagline">Brand Content System</p>
        <nav className="tabs">
          <button
            className={activeTab === 'image' ? 'active' : ''}
            onClick={() => setActiveTab('image')}
          >
            Image
          </button>
          <button
            className={activeTab === 'video' ? 'active' : ''}
            onClick={() => setActiveTab('video')}
          >
            Video
          </button>
          <button
            className={activeTab === 'gallery' ? 'active' : ''}
            onClick={() => setActiveTab('gallery')}
          >
            Gallery
          </button>
          <button
            className={activeTab === 'competitor' ? 'active' : ''}
            onClick={() => setActiveTab('competitor')}
          >
            Competitor Library
          </button>
        </nav>
      </header>
      <main className="app-main">
        {activeTab === 'image' && (
          <ImageGenerator onGenerated={(urls, prompt) => urls.forEach(u => addToGallery('image', u, prompt))} />
        )}
        {activeTab === 'video' && (
          <VideoGenerator onGenerated={(url, prompt) => addToGallery('video', url, prompt)} />
        )}
        {activeTab === 'gallery' && <ContentGallery items={galleryItems} />}
        {activeTab === 'competitor' && <CompetitorLibrary />}
      </main>
    </div>
  )
}

export default App
