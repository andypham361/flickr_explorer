import { useCallback, useEffect, useRef, useState } from 'react'
import { FlickrApiError, searchPhotos } from '../api/flickrApi'
import type { FlickrPhoto } from '../types/flickr'

type SearchStatus = 'idle' | 'loading' | 'error' | 'success'

interface UseFlickrSearchState {
  photos: FlickrPhoto[]
  status: SearchStatus
  error: string | null
  isLoadingMore: boolean
  loadMoreError: string | null
  hasMore: boolean
  searchTerm: string
  totalResults: number | null
}

const initialState: UseFlickrSearchState = {
  photos: [],
  status: 'idle',
  error: null,
  isLoadingMore: false,
  loadMoreError: null,
  hasMore: false,
  searchTerm: '',
  totalResults: null,
}

function toErrorMessage(error: unknown): string {
  if (error instanceof FlickrApiError) return error.message
  return 'Something went wrong while talking to Flickr. Please try again.'
}

/** Merges a new page of photos into an existing list, dropping duplicate IDs. */
function mergeUniquePhotos(existing: FlickrPhoto[], incoming: FlickrPhoto[]): FlickrPhoto[] {
  const seenIds = new Set(existing.map((photo) => photo.id))
  const uniqueIncoming = incoming.filter((photo) => !seenIds.has(photo.id))
  return [...existing, ...uniqueIncoming]
}

export function useFlickrSearch() {
  const [state, setState] = useState<UseFlickrSearchState>(initialState)
  const pageRef = useRef(1)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => abortControllerRef.current?.abort()
  }, [])

  const search = useCallback((rawTerm: string) => {
    const trimmedTerm = rawTerm.trim()
    if (!trimmedTerm) return

    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    pageRef.current = 1
    setState({ ...initialState, status: 'loading', searchTerm: trimmedTerm })

    searchPhotos({ searchTerm: trimmedTerm, page: 1, signal: controller.signal })
      .then((payload) => {
        setState((prev) => ({
          ...prev,
          status: 'success',
          photos: payload.photo,
          hasMore: payload.page < payload.pages,
          totalResults: payload.total,
        }))
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState((prev) => ({ ...prev, status: 'error', error: toErrorMessage(error) }))
      })
  }, [])

  const loadMore = useCallback(() => {
    if (state.status !== 'success' || state.isLoadingMore || !state.hasMore) return

    const nextPage = pageRef.current + 1
    const searchTerm = state.searchTerm

    setState((prev) => ({ ...prev, isLoadingMore: true, loadMoreError: null }))

    searchPhotos({ searchTerm, page: nextPage, signal: abortControllerRef.current?.signal })
      .then((payload) => {
        pageRef.current = nextPage
        setState((prev) => ({
          ...prev,
          isLoadingMore: false,
          photos: mergeUniquePhotos(prev.photos, payload.photo),
          hasMore: nextPage < payload.pages,
          totalResults: payload.total,
        }))
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState((prev) => ({
          ...prev,
          isLoadingMore: false,
          loadMoreError: toErrorMessage(error),
        }))
      })
  }, [state.status, state.isLoadingMore, state.hasMore, state.searchTerm])

  return {
    photos: state.photos,
    status: state.status,
    error: state.error,
    isLoadingMore: state.isLoadingMore,
    loadMoreError: state.loadMoreError,
    hasMore: state.hasMore,
    searchTerm: state.searchTerm,
    totalResults: state.totalResults,
    search,
    loadMore,
  }
}
