import type { FlickrSearchPhotosPayload, FlickrSearchResponse } from '../types/flickr'

const FLICKR_ENDPOINT = 'https://api.flickr.com/services/rest/'
const PER_PAGE = 30

/** Error raised for any failure the caller should show a friendly message for. */
export class FlickrApiError extends Error {}

export interface SearchPhotosParams {
  searchTerm: string
  page: number
  signal?: AbortSignal
}

export async function searchPhotos({
  searchTerm,
  page,
  signal,
}: SearchPhotosParams): Promise<FlickrSearchPhotosPayload> {
  const apiKey = import.meta.env.VITE_FLICKR_API_KEY

  if (!apiKey) {
    throw new FlickrApiError(
      'Flickr API key is missing. Add VITE_FLICKR_API_KEY to your .env.local file.',
    )
  }

  const params = new URLSearchParams({
    method: 'flickr.photos.search',
    api_key: apiKey,
    text: searchTerm,
    format: 'json',
    nojsoncallback: '1',
    page: String(page),
    per_page: String(PER_PAGE),
    safe_search: '1',
    content_type: '1',
    media: 'photos',
  })

  let response: Response
  try {
    response = await fetch(`${FLICKR_ENDPOINT}?${params.toString()}`, { signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new FlickrApiError('Could not reach Flickr. Check your network connection and try again.')
  }

  if (!response.ok) {
    throw new FlickrApiError('Flickr returned an unexpected error. Please try again.')
  }

  let data: FlickrSearchResponse
  try {
    data = (await response.json()) as FlickrSearchResponse
  } catch {
    throw new FlickrApiError('Flickr returned an unreadable response. Please try again.')
  }

  if (data.stat === 'fail') {
    throw new FlickrApiError(data.message || 'Flickr could not complete this search.')
  }

  return data.photos
}
