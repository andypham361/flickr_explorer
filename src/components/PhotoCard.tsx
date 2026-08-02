import type { FlickrPhoto } from '../types/flickr'
import { getPhotoAltText, getThumbnailUrl } from '../utils/photoUrls'

interface PhotoCardProps {
  photo: FlickrPhoto
  onSelect: (photo: FlickrPhoto) => void
}

export function PhotoCard({ photo, onSelect }: PhotoCardProps) {
  return (
    <li className="photo-grid__item">
      <button
        type="button"
        className="photo-card"
        onClick={() => onSelect(photo)}
        aria-label={`View larger image: ${getPhotoAltText(photo)}`}
      >
        <img className="photo-card__image" src={getThumbnailUrl(photo)} alt="" loading="lazy" />
      </button>
    </li>
  )
}
