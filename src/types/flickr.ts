/**
 * A single photo record as returned by flickr.photos.search.
 */
export interface FlickrPhoto {
  id: string
  owner: string
  secret: string
  server: string
  farm: number
  title: string
}

/** Pagination metadata embedded in a successful search response. */
export interface FlickrPagination {
  page: number
  pages: number
  perpage: number
  total: number
}

export interface FlickrSearchPhotosPayload extends FlickrPagination {
  photo: FlickrPhoto[]
}

export interface FlickrSearchSuccessResponse {
  stat: 'ok'
  photos: FlickrSearchPhotosPayload
}

export interface FlickrSearchFailureResponse {
  stat: 'fail'
  code: number
  message: string
}

export type FlickrSearchResponse =
  | FlickrSearchSuccessResponse
  | FlickrSearchFailureResponse
