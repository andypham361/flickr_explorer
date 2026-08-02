import { useEffect, useRef, useState } from 'react'
import type { FlickrPhoto } from '../types/flickr'
import { downloadImage } from '../utils/downloadImage'
import { getLargeImageUrl, getPhotoAltText } from '../utils/photoUrls'

interface PhotoModalProps {
  photo: FlickrPhoto
  onClose: () => void
}

type DownloadState = 'idle' | 'downloading' | 'error'

export function PhotoModal({ photo, onClose }: PhotoModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [downloadState, setDownloadState] = useState<DownloadState>('idle')

  // Move focus into the modal on open, and restore it to the trigger on close.
  useEffect(() => {
    const previouslyFocusedElement = document.activeElement as HTMLElement | null
    closeButtonRef.current?.focus()

    return () => {
      previouslyFocusedElement?.focus()
    }
  }, [])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  async function handleDownload() {
    setDownloadState('downloading')
    try {
      await downloadImage(getLargeImageUrl(photo), `flickr-${photo.id}.jpg`)
      setDownloadState('idle')
    } catch {
      setDownloadState('error')
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={getPhotoAltText(photo)}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="modal__close"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>
        <figure className="modal__figure">
          <img className="modal__image" src={getLargeImageUrl(photo)} alt={getPhotoAltText(photo)} />
          <figcaption className="modal__meta">
            <div className="modal__actions">
              <button
                type="button"
                className="modal__download"
                onClick={handleDownload}
                disabled={downloadState === 'downloading'}
              >
                {downloadState === 'downloading' ? 'Downloading…' : 'Download'}
              </button>
              {downloadState === 'error' && (
                <p className="modal__download-error" role="alert">
                  Couldn't download this image. Please try again.
                </p>
              )}
            </div>
          </figcaption>
        </figure>
      </div>
    </div>
  )
}
