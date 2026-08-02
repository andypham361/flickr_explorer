import type { FlickrPhoto } from '../types/flickr'

/** Flickr size suffixes. See https://www.flickr.com/services/api/misc.urls.html */
export type FlickrSizeSuffix = 'q' | 'n' | 'z' | 'b'

const FLICKR_IMAGE_HOST = 'https://live.staticflickr.com'

export function getFlickrImageUrl(
  photo: Pick<FlickrPhoto, 'server' | 'id' | 'secret'>,
  sizeSuffix: FlickrSizeSuffix,
): string {
  return `${FLICKR_IMAGE_HOST}/${photo.server}/${photo.id}_${photo.secret}_${sizeSuffix}.jpg`
}

/** Small square thumbnail (150px) used in the results grid. */
export function getThumbnailUrl(photo: Pick<FlickrPhoto, 'server' | 'id' | 'secret'>): string {
  return getFlickrImageUrl(photo, 'q')
}

/** Larger image (1024px, longest edge) used in the modal. */
export function getLargeImageUrl(photo: Pick<FlickrPhoto, 'server' | 'id' | 'secret'>): string {
  return getFlickrImageUrl(photo, 'b')
}

export function getPhotoAltText(photo: Pick<FlickrPhoto, 'title'>): string {
  return photo.title.trim() || 'Untitled Flickr photo'
}
