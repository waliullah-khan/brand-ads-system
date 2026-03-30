import './AdTypePresets.css'

const PRESETS = {
  functional: {
    label: 'Functional',
    prompt: 'Product shot on clean white background, sharp focus, professional lighting, showcasing key features and benefits',
  },
  aspirational: {
    label: 'Aspirational',
    prompt: 'Luxurious lifestyle scene, premium aesthetic, soft golden lighting, evokes desire and aspiration',
  },
  lifestyle: {
    label: 'Lifestyle',
    prompt: 'Authentic everyday moment, natural setting, warm ambient light, relatable and engaging',
  },
} as const

interface AdTypePresetsProps {
  onSelect: (prompt: string) => void
}

export default function AdTypePresets({ onSelect }: AdTypePresetsProps) {
  return (
    <div className="ad-type-presets">
      <span className="presets-label">Ad type:</span>
      <div className="presets-buttons">
        {(Object.entries(PRESETS) as [keyof typeof PRESETS, (typeof PRESETS)[keyof typeof PRESETS]][]).map(
          ([key, { label, prompt }]) => (
            <button
              key={key}
              type="button"
              className="preset-btn"
              onClick={() => onSelect(prompt)}
            >
              {label}
            </button>
          )
        )}
      </div>
    </div>
  )
}
