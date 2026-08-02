import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import type { FlickrPhoto, FlickrSearchResponse } from './types/flickr'

function makePhoto(overrides: Partial<FlickrPhoto> = {}): FlickrPhoto {
  return {
    id: '1',
    owner: 'owner-1',
    secret: 'secret1',
    server: '1234',
    farm: 1,
    title: 'A test photo',
    ...overrides,
  }
}

function jsonResponse(body: FlickrSearchResponse, ok = true): Response {
  return {
    ok,
    status: ok ? 200 : 500,
    json: async () => body,
  } as Response
}

function blobResponse(ok = true): Response {
  return {
    ok,
    status: ok ? 200 : 500,
    blob: async () => new Blob(['fake-image-bytes']),
  } as Response
}

async function searchFor(term: string) {
  const user = userEvent.setup()
  render(<App />)
  const input = screen.getByLabelText(/search flickr photos/i)
  await user.type(input, term)
  await user.click(screen.getByRole('button', { name: /search/i }))
  return user
}

describe('App', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_FLICKR_API_KEY', 'test-api-key')
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('does not call the API for an empty search', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /search/i }))

    expect(fetch).not.toHaveBeenCalled()
  })

  it('displays photos after a successful search', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        stat: 'ok',
        photos: {
          page: 1,
          pages: 1,
          perpage: 30,
          total: 1,
          photo: [makePhoto({ id: '1', title: 'Sunset' })],
        },
      }),
    )

    await searchFor('flowers')

    expect(await screen.findByRole('button', { name: /view larger image: sunset/i })).toBeInTheDocument()
    expect(screen.getByText(/showing 1 of 1 results for "flowers"/i)).toBeInTheDocument()
  })

  it('shows a readable error message when the API call fails', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ stat: 'fail', code: 100, message: 'Invalid API key' }),
    )

    await searchFor('flowers')

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid API key')
  })

  it('opens a modal when a photo is clicked', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        stat: 'ok',
        photos: {
          page: 1,
          pages: 1,
          perpage: 30,
          total: 1,
          photo: [makePhoto({ id: '1', title: 'Sunset' })],
        },
      }),
    )

    const user = await searchFor('flowers')
    const thumbnail = await screen.findByRole('button', { name: /view larger image: sunset/i })
    await user.click(thumbnail)

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(within(dialog).getByAltText('Sunset')).toBeInTheDocument()
  })

  it('closes the modal when Escape is pressed', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        stat: 'ok',
        photos: {
          page: 1,
          pages: 1,
          perpage: 30,
          total: 1,
          photo: [makePhoto({ id: '1', title: 'Sunset' })],
        },
      }),
    )

    const user = await searchFor('flowers')
    const thumbnail = await screen.findByRole('button', { name: /view larger image: sunset/i })
    await user.click(thumbnail)
    await screen.findByRole('dialog')

    await user.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('appends new photos when loading another page', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        jsonResponse({
          stat: 'ok',
          photos: {
            page: 1,
            pages: 2,
            perpage: 30,
            total: 2,
            photo: [makePhoto({ id: '1', title: 'First photo' })],
          },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          stat: 'ok',
          photos: {
            page: 2,
            pages: 2,
            perpage: 30,
            total: 2,
            photo: [makePhoto({ id: '2', title: 'Second photo' })],
          },
        }),
      )

    const user = await searchFor('flowers')
    await screen.findByRole('button', { name: /view larger image: first photo/i })

    await user.click(screen.getByRole('button', { name: /load more/i }))

    await screen.findByRole('button', { name: /view larger image: second photo/i })
    expect(screen.getByRole('button', { name: /view larger image: first photo/i })).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('loads more results automatically when the load-more control scrolls into view', async () => {
    let intersectionCallback: IntersectionObserverCallback | undefined
    class FakeIntersectionObserver implements IntersectionObserver {
      readonly root = null
      readonly rootMargin = ''
      readonly scrollMargin = ''
      readonly thresholds: ReadonlyArray<number> = []
      constructor(callback: IntersectionObserverCallback) {
        intersectionCallback = callback
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords(): IntersectionObserverEntry[] {
        return []
      }
    }
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)

    vi.mocked(fetch)
      .mockResolvedValueOnce(
        jsonResponse({
          stat: 'ok',
          photos: {
            page: 1,
            pages: 2,
            perpage: 30,
            total: 2,
            photo: [makePhoto({ id: '1', title: 'First photo' })],
          },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          stat: 'ok',
          photos: {
            page: 2,
            pages: 2,
            perpage: 30,
            total: 2,
            photo: [makePhoto({ id: '2', title: 'Second photo' })],
          },
        }),
      )

    await searchFor('flowers')
    await screen.findByRole('button', { name: /view larger image: first photo/i })

    intersectionCallback?.(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    )

    await screen.findByRole('button', { name: /view larger image: second photo/i })
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('downloads the full-size image when Download is clicked', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        jsonResponse({
          stat: 'ok',
          photos: {
            page: 1,
            pages: 1,
            perpage: 30,
            total: 1,
            photo: [makePhoto({ id: '1', title: 'Sunset' })],
          },
        }),
      )
      .mockResolvedValueOnce(blobResponse())

    const createObjectURL = vi.fn().mockReturnValue('blob:mock-url')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL })

    const user = await searchFor('flowers')
    const thumbnail = await screen.findByRole('button', { name: /view larger image: sunset/i })
    await user.click(thumbnail)
    await screen.findByRole('dialog')

    await user.click(screen.getByRole('button', { name: /download/i }))

    await waitFor(() => expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url'))
    expect(createObjectURL).toHaveBeenCalled()
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('shows a readable error when the image download fails', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        jsonResponse({
          stat: 'ok',
          photos: {
            page: 1,
            pages: 1,
            perpage: 30,
            total: 1,
            photo: [makePhoto({ id: '1', title: 'Sunset' })],
          },
        }),
      )
      .mockResolvedValueOnce(blobResponse(false))

    const user = await searchFor('flowers')
    const thumbnail = await screen.findByRole('button', { name: /view larger image: sunset/i })
    await user.click(thumbnail)
    await screen.findByRole('dialog')

    await user.click(screen.getByRole('button', { name: /download/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't download this image/i)
  })
})
