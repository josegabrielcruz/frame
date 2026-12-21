import type { ArtworkSize } from './types'

export const SIZES: ArtworkSize[] = [
  { id: 'banner',  label: 'Banner',  width: 1920, height: 1080, aspect: '16:9' },
  { id: 'square',  label: 'Square',  width: 1080, height: 1080, aspect: '1:1'  },
  { id: 'poster',  label: 'Poster',  width:  800, height: 1200, aspect: '2:3'  },
]

export const DEFAULT_SIZE = SIZES[0]

export function getSizeById(id: string): ArtworkSize {
  return SIZES.find(s => s.id === id) ?? DEFAULT_SIZE
}

// Preview display widths — same aspect ratio, screen-friendly scale
export const PREVIEW_WIDTHS: Record<string, number> = {
  banner: 480,
  square: 300,
  poster: 220,
}
