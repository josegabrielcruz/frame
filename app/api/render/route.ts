import { ImageResponse } from '@vercel/og'
import { getSizeById } from '@/lib/sizes'
import { MediaCard } from '@/lib/templates/MediaCard'
import type { ArtworkConfig } from '@/lib/types'

export const runtime = 'edge'

// Accepts both GET (for <img src> previews and download links) and POST (for batch)
export async function GET(req: Request): Promise<Response> {
  const { searchParams } = new URL(req.url)
  const rawConfig = searchParams.get('config')

  if (!rawConfig) return new Response('config param required', { status: 400 })

  let parsed: { config: ArtworkConfig; size?: string }
  try {
    parsed = JSON.parse(decodeURIComponent(rawConfig))
  } catch {
    return new Response('Invalid config JSON', { status: 400 })
  }

  return render(parsed.config, parsed.size ?? 'banner')
}

export async function POST(req: Request): Promise<Response> {
  let body: { config: ArtworkConfig; size?: string }
  try {
    body = await req.json()
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }
  return render(body.config, body.size ?? 'banner')
}

function render(config: ArtworkConfig, sizeId: string): Response {
  if (!config?.title)       return new Response('config.title required',       { status: 400 })
  if (!config?.accentColor) return new Response('config.accentColor required', { status: 400 })

  const size = getSizeById(sizeId)

  return new ImageResponse(
    MediaCard({ config, size }),
    {
      width:  size.width,
      height: size.height,
      headers: { 'Cache-Control': 'no-store' },
    }
  )
}
