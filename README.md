# Flickr Explorer

A single-page app for searching Flickr's public photos. Search, browse results in a grid, click any photo to view it larger.

## Tech Stack

- **React + TypeScript** — seemed like the right fit for a small, well-defined UI
- **Vite** — fast dev server, minimal config
- **Plain CSS** — small app with fixed components, didn't need a framework
- **Vitest + React Testing Library** — same transform as Vite, tests user behavior not implementation
- **ESLint** — catches hook dependency issues, enforces strict TypeScript

Kept it simple: no global state, no router, no UI kit. Single screen with local state.

## Optional Features

Assignment said pick one optional feature. I picked **tests** (Vitest + RTL covering search, pagination, modal, downloads, errors). Also added a **download button** since the Blob URL approach was interesting to implement.

## Setup

1. Install dependencies:

   ```
   npm install
   ```

2. Create a local env file with your Flickr API key:

   ```
   cp .env.example .env.local
   ```

   Then edit `.env.local` and set:

   ```
   VITE_FLICKR_API_KEY=your_flickr_api_key
   ```

   Get a key at https://www.flickr.com/services/apps/create/.

3. Run the dev server:

   ```
   npm run dev
   ```

4. Run tests:

   ```
   npm test
   ```

5. Lint:

   ```
   npm run lint
   ```

6. Production build:

   ```
   npm run build
   ```

## Architecture

```
src/
  api/flickrApi.ts       fetch wrapper for flickr.photos.search; throws FlickrApiError
                          with a user-facing message, never a raw response/exception
  hooks/useFlickrSearch.ts  owns search state: photos, status, pagination, AbortController
  hooks/useLoadMoreOnScroll.ts  IntersectionObserver wrapper that auto-triggers "load more"
  components/
    SearchForm.tsx        controlled text input + submit button
    PhotoGrid.tsx          renders a list of PhotoCard
    PhotoCard.tsx          one thumbnail button
    PhotoModal.tsx         dialog with focus management, Escape/backdrop close,
                           and the Download button
    StatusMessage.tsx      shared loading/empty/error line, wired to an ARIA live region
  types/flickr.ts         Flickr API request/response shapes
  utils/photoUrls.ts      builds staticflickr.com URLs and photo alt text
  utils/downloadImage.ts  fetches an image as a Blob and saves it via a blob: object URL
  App.tsx                 composes the above, holds `selectedPhoto` UI state
```

`App.tsx` intentionally stays thin: search/pagination logic lives in `useFlickrSearch`, and
each component owns one piece of UI. This keeps the components easy to read in isolation and
easy to test.

**Data flow:** `useFlickrSearch` keeps the photo list, request status
(`idle | loading | error | success`), and separate "loading more" state so a failed second
page doesn't wipe out photos already on screen. Submitting a new search cancels any in-flight
request via `AbortController`, resets pagination, and (in `App.tsx`) closes an open modal.
Duplicate photo IDs are filtered out when a new page is appended.

**Pagination:** Assignment said button OR auto-scroll. Did both. Button stays in DOM for keyboard users, IntersectionObserver on that same button triggers auto-load when scrolling near bottom. Auto-load disabled after failures to prevent retry loops.
