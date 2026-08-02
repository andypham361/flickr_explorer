/**
 * Downloads a cross-origin image to the browser's Downloads folder.
 * A plain `<a download>` only forces a save for same-origin URLs; fetching the
 * bytes into a blob and pointing the link at a blob: URL makes it same-origin
 * from the browser's perspective, so the download always triggers instead of
 * navigating to (or inline-rendering) the image.
 */
export async function downloadImage(url: string, filename: string): Promise<void> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Image download failed')
  }

  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)

  try {
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
