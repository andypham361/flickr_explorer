import { useState } from 'react'
import { SearchForm } from './components/SearchForm'
import { PhotoGrid } from './components/PhotoGrid'
import { PhotoModal } from './components/PhotoModal'
import { StatusMessage } from './components/StatusMessage'
import { useFlickrSearch } from './hooks/useFlickrSearch'
import { useLoadMoreOnScroll } from './hooks/useLoadMoreOnScroll'
import type { FlickrPhoto } from './types/flickr'

export default function App() {
  const {
    photos,
    status,
    error,
    isLoadingMore,
    loadMoreError,
    hasMore,
    searchTerm,
    totalResults,
    search,
    loadMore,
  } = useFlickrSearch()
  const [selectedPhoto, setSelectedPhoto] = useState<FlickrPhoto | null>(null)

  // Auto-load the next page on scroll, but not right after a failed page load —
  // that should wait for the user to retry via the button.
  const loadMoreRef = useLoadMoreOnScroll(hasMore && !isLoadingMore && !loadMoreError, loadMore)

  function handleSearch(term: string) {
    setSelectedPhoto(null)
    search(term)
  }

  const showEmptyState = status === 'success' && photos.length === 0

  return (
    <div className="app">
      <header className="app__header">
        <h1>Flickr Explorer</h1>
        <p>Search Flickr's public photos and browse the results.</p>
      </header>

      <main className="app__main">
        <SearchForm onSearch={handleSearch} />

        <div className="app__status">
          {status === 'loading' && <StatusMessage message={`Searching for "${searchTerm}"…`} />}
          {status === 'error' && (
            <StatusMessage tone="error" message={error ?? 'Something went wrong.'} />
          )}
          {showEmptyState && (
            <StatusMessage message={`No photos found for "${searchTerm}". Try another search.`} />
          )}
        </div>

        {photos.length > 0 && (
          <>
            {totalResults !== null && (
              <p className="app__result-count">
                Showing {photos.length.toLocaleString()} of {totalResults.toLocaleString()} results
                for "{searchTerm}"
              </p>
            )}

            <PhotoGrid photos={photos} onSelectPhoto={setSelectedPhoto} />

            <div className="app__load-more">
              {hasMore && (
                <button
                  ref={loadMoreRef}
                  type="button"
                  className="load-more-button"
                  onClick={loadMore}
                  disabled={isLoadingMore}
                >
                  {isLoadingMore ? 'Loading…' : 'Load more'}
                </button>
              )}
              {loadMoreError && <StatusMessage tone="error" message={loadMoreError} />}
            </div>
          </>
        )}
      </main>

      {selectedPhoto && (
        <PhotoModal photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
      )}
    </div>
  )
}
