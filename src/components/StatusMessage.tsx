interface StatusMessageProps {
  message: string
  tone?: 'info' | 'error'
}

/** A visible status line that also announces itself to screen readers. */
export function StatusMessage({ message, tone = 'info' }: StatusMessageProps) {
  return (
    <p
      className={`status-message status-message--${tone}`}
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
    >
      {message}
    </p>
  )
}
