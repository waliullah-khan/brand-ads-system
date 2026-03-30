import './LoadingAnimation.css'

interface LoadingAnimationProps {
  message?: string
  variant?: 'dots' | 'pulse' | 'sparkle'
}

export default function LoadingAnimation({ message, variant = 'dots' }: LoadingAnimationProps) {
  return (
    <div className={`loading-animation loading-animation--${variant}`} role="status" aria-live="polite">
      <div className="loading-animation__visual">
        {variant === 'dots' && (
          <>
            <span className="loading-dot" />
            <span className="loading-dot" />
            <span className="loading-dot" />
          </>
        )}
        {variant === 'pulse' && (
          <div className="loading-pulse">
            <span />
            <span />
            <span />
          </div>
        )}
        {variant === 'sparkle' && (
          <div className="loading-sparkle">
            <span />
            <span />
            <span />
            <span />
          </div>
        )}
      </div>
      {message && <p className="loading-animation__message">{message}</p>}
    </div>
  )
}
