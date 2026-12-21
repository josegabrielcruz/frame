import JSZip from 'jszip'
import { SIZES } from '@/lib/sizes'
import { renderToBuffer, safeFilename } from '@/lib/renderImage'
import type { ArtworkConfig } from '@/lib/types'

// Node.js runtime — jszip uses Buffer which isn't available in edge
export const runtime = 'nodejs'

const MAX_ITEMS = 20

export async function POST(req: Request): Promise<Response> {
  let body: { items: ArtworkConfig[]; sizes?: string[] }
  try {
    body = await req.json()
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  const { items, sizes: sizeIds = ['banner'] } = body

  if (!Array.isArray(items) || items.length === 0) {
    return new Response('"items" must be a non-empty array', { status: 400 })
  }
  if (items.length > MAX_ITEMS) {
    return new Response(`Max ${MAX_ITEMS} items per batch`, { status: 400 })
  }

  // Validate requested size IDs
  const validSizeIds = sizeIds.filter(id => SIZES.some(s => s.id === id))
  if (validSizeIds.length === 0) {
    return new Response('No valid size IDs', { status: 400 })
  }

  const zip = new JSZip()

  for (const config of items) {
    if (!config.title || !config.accentColor) continue

    for (const sizeId of validSizeIds) {
      const buffer = await renderToBuffer(config, sizeId)
      const filename = safeFilename(config.title, sizeId)
      // If multiple sizes, group by size folder
      const path = validSizeIds.length > 1 ? `${sizeId}/${filename}` : filename
      zip.file(path, buffer)
    }
  }

  const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })

  return new Response(new Uint8Array(zipBuffer), {
    headers: {
      'Content-Type':        'application/zip',
      'Content-Disposition': 'attachment; filename="frame-batch.zip"',
      'Cache-Control':       'no-store',
    },
  })
}
