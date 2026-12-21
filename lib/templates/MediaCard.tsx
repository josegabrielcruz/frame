import type { ArtworkConfig, ArtworkSize } from '../types'

// Satori uses React JSX but renders to SVG — no CSS Modules, no external fonts beyond loaded ones.
// All styles must be inline objects. No display:grid, no gap on non-flex elements.

interface MediaCardProps {
  config: ArtworkConfig
  size:   ArtworkSize
}

export function MediaCard({ config, size }: MediaCardProps) {
  const { title, subtitle, genre, accentColor, accentOpacity = 0.4, backgroundImage } = config
  const { width, height } = size

  const isPortrait  = height > width
  const isBanner    = size.id === 'banner'
  const titleSize   = isBanner ? 72 : isPortrait ? 56 : 64
  const subtitleSize = isBanner ? 32 : isPortrait ? 24 : 28
  const pad         = Math.round(width * 0.06)

  const accentRgb = hexToRgb(accentColor)
  const overlayColor = accentRgb
    ? `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, ${accentOpacity})`
    : `rgba(0,0,0,${accentOpacity})`

  return (
    <div
      style={{
        display:         'flex',
        flexDirection:   'column',
        width:           `${width}px`,
        height:          `${height}px`,
        position:        'relative',
        overflow:        'hidden',
        fontFamily:      'Inter, sans-serif',
        backgroundColor: '#0a0a0a',
      }}
    >
      {/* Background image */}
      {backgroundImage && (
        <img
          src={backgroundImage}
          style={{
            position:   'absolute',
            top:        0,
            left:       0,
            width:      '100%',
            height:     '100%',
            objectFit:  'cover',
            objectPosition: 'center',
          }}
        />
      )}

      {/* Dark gradient scrim — stronger at bottom for text legibility */}
      <div
        style={{
          position:   'absolute',
          top:        0,
          left:       0,
          width:      '100%',
          height:     '100%',
          background: `linear-gradient(to bottom, rgba(0,0,0,0.0) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.65) 100%)`,
        }}
      />

      {/* Accent color tint overlay — mixBlendMode not supported in Satori, plain rgba only */}
      <div
        style={{
          position:        'absolute',
          top:             0,
          left:            0,
          width:           '100%',
          height:          '100%',
          backgroundColor: overlayColor,
        }}
      />

      {/* Accent glow at top-left corner */}
      <div
        style={{
          position:        'absolute',
          top:             -width * 0.1,
          left:            -width * 0.05,
          width:           width * 0.6,
          height:          width * 0.4,
          borderRadius:    '50%',
          backgroundColor: accentColor,
          opacity:         0.18,
          filter:          `blur(${Math.round(width * 0.08)}px)`,
        }}
      />

      {/* Content — anchored to bottom */}
      <div
        style={{
          position:      'absolute',
          bottom:        0,
          left:          0,
          right:         0,
          display:       'flex',
          flexDirection: 'column',
          padding:       `${pad}px`,
        }}
      >
        {/* Genre tag */}
        {genre && (
          <div
            style={{
              display:         'flex',
              alignItems:      'center',
              marginBottom:    Math.round(height * 0.018),
            }}
          >
            <div
              style={{
                backgroundColor: accentColor,
                color:           '#fff',
                fontSize:        Math.round(titleSize * 0.26),
                fontWeight:      700,
                letterSpacing:   '0.1em',
                textTransform:   'uppercase',
                padding:         `${Math.round(height * 0.008)}px ${Math.round(width * 0.018)}px`,
                borderRadius:    4,
              }}
            >
              {genre}
            </div>
          </div>
        )}

        {/* Title */}
        <div
          style={{
            color:        '#ffffff',
            fontSize:     titleSize,
            fontWeight:   800,
            lineHeight:   1.1,
            letterSpacing: '-0.02em',
            marginBottom: subtitle ? Math.round(height * 0.012) : 0,
          }}
        >
          {title}
        </div>

        {/* Subtitle */}
        {subtitle && (
          <div
            style={{
              color:       'rgba(255,255,255,0.72)',
              fontSize:    subtitleSize,
              fontWeight:  400,
              lineHeight:  1.4,
              letterSpacing: '0.01em',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      {/* Accent bar — bottom edge */}
      <div
        style={{
          position:        'absolute',
          bottom:          0,
          left:            0,
          right:           0,
          height:          Math.round(height * 0.004),
          backgroundColor: accentColor,
        }}
      />
    </div>
  )
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : null
}
