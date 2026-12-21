import { ImageResponse } from '@vercel/og'
import { getSizeById } from './sizes'
import { MediaCard } from './templates/MediaCard'
import type { ArtworkConfig } from './types'

/** Renders a single artwork config to a PNG buffer — used by the batch route. */
export async function renderToBuffer(config: ArtworkConfig, sizeId = 'banner'): Promise<Buffer> {
  const size = getSizeById(sizeId)
  const response = new ImageResponse(
    MediaCard({ config, size }),
    { width: size.width, height: size.height }
  )
  const ab = await response.arrayBuffer()
  return Buffer.from(ab)
}

export function safeFilename(title: string, sizeId: string): string {
  return `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${sizeId}.png`
}
