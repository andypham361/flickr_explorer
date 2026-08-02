import type { FlickrPhoto } from '../types/flickr'
import { PhotoCard } from './PhotoCard'

interface PhotoGridProps {
  photos: FlickrPhoto[]
  onSelectPhoto: (photo: FlickrPhoto) => void
}

export function PhotoGrid({ photos, onSelectPhoto }: PhotoGridProps) {
  return (
    <ul className="photo-grid">
      {photos.map((photo) => (
        <PhotoCard key={photo.id} photo={photo} onSelect={onSelectPhoto} />
      ))}
    </ul>
  )
}
