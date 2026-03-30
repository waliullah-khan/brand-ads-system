import './ContentGallery.css'

interface GalleryItem {
  type: 'image' | 'video'
  url: string
  prompt?: string
}

interface ContentGalleryProps {
  items: GalleryItem[]
}

export default function ContentGallery({ items }: ContentGalleryProps) {
  if (items.length === 0) {
    return (
      <div className="content-gallery content-gallery--empty">
        <p>No generated content yet. Create images or videos to see them here.</p>
      </div>
    )
  }

  return (
    <div className="content-gallery">
      <div className="gallery-grid">
        {items.map((item, i) => (
          <div key={`${item.type}-${i}-${item.url}`} className="gallery-item">
            {item.type === 'image' ? (
              <img src={item.url} alt={item.prompt || 'Generated image'} />
            ) : (
              <video src={item.url} controls muted />
            )}
            <div className="gallery-item-actions">
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="action-link">
                Open
              </a>
              <a href={item.url} download className="action-link">
                Download
              </a>
            </div>
            {item.prompt && (
              <p className="gallery-item-prompt" title={item.prompt}>
                {item.prompt.slice(0, 60)}
                {item.prompt.length > 60 ? '...' : ''}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
