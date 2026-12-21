'use client'

import { useState, useCallback, useTransition, useEffect, useRef } from 'react'
import { SIZES, PREVIEW_WIDTHS } from '@/lib/sizes'
import type { ArtworkConfig, ArtworkSize } from '@/lib/types'
import styles from './page.module.css'

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

const DEFAULT_BATCH = JSON.stringify([
  { title: 'The Midnight Run', subtitle: 'Season 1', genre: 'Thriller', accentColor: '#e63946' },
  { title: 'Nova Station',     subtitle: 'A sci-fi epic',              genre: 'Sci-Fi',  accentColor: '#7b5ea7' },
  { title: 'Still Waters',     subtitle: 'A quiet summer',             genre: 'Drama',   accentColor: '#2a9d8f' },
], null, 2)

const DEFAULT_CONFIG: ArtworkConfig = {
  title:            'Untitled',
  subtitle:         'A story worth telling',
  genre:            'Drama',
  accentColor:      '#e63946',
  accentOpacity:    0.4,
  backgroundImage:  '',
}

interface PreviewCardProps {
  config:  ArtworkConfig
  size:    ArtworkSize
}

function PreviewCard({ config, size }: PreviewCardProps) {
  const previewWidth  = PREVIEW_WIDTHS[size.id]
  const previewHeight = Math.round(previewWidth * size.height / size.width)
  const src = `/api/render?config=${encodeURIComponent(JSON.stringify({ config, size: size.id }))}`
  const filename = `${config.title.toLowerCase().replace(/\s+/g, '-')}-${size.id}.png`

  const [isLoading, setIsLoading] = useState(true)
  const prevSrc = useRef<string>('')

  // Track src changes without remounting the img — keeps old render visible while new one loads
  useEffect(() => {
    if (src !== prevSrc.current) {
      prevSrc.current = src
      setIsLoading(true)
    }
  }, [src])

  return (
    <div className={styles.previewCard}>
      <div className={styles.previewMeta}>
        <span className={styles.previewLabel}>{size.label}</span>
        <span className={styles.previewDims}>{size.aspect} &mdash; {size.width}&times;{size.height}</span>
      </div>
      <div
        className={`${styles.previewFrame} ${isLoading ? styles.previewFrameLoading : ''}`}
        style={{ width: previewWidth, height: previewHeight }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={size.id}
          src={src}
          width={previewWidth}
          height={previewHeight}
          alt={`${size.label} artwork`}
          className={styles.previewImg}
          onLoad={e => {
            (e.currentTarget as HTMLImageElement).style.opacity = '1'
            setIsLoading(false)
          }}
          style={{ opacity: 0, transition: 'opacity 0.3s ease' }}
        />
      </div>
      <a className={styles.downloadLink} href={src} download={filename}>
        ↓ {size.label.toLowerCase()}
      </a>
    </div>
  )
}

export default function FramePage() {
  const [config, setConfig]  = useState<ArtworkConfig>(DEFAULT_CONFIG)
  const debouncedConfig      = useDebounce(config, 350)
  const isPending            = config !== debouncedConfig
  const [, startTransition]  = useTransition()

  // Batch state
  const [batchJson,    setBatchJson]    = useState(DEFAULT_BATCH)
  const [batchSizes,   setBatchSizes]   = useState<string[]>(['banner'])
  const [batchStatus,  setBatchStatus]  = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [batchError,   setBatchError]   = useState('')
  const [downloadAllStatus, setDownloadAllStatus] = useState<'idle' | 'loading'>('idle')

  const handleBatchDownload = useCallback(async () => {
    let items: ArtworkConfig[]
    try {
      items = JSON.parse(batchJson)
      if (!Array.isArray(items)) throw new Error('must be an array')
    } catch (e) {
      setBatchError(`JSON parse error: ${e instanceof Error ? e.message : e}`)
      setBatchStatus('error')
      return
    }
    setBatchStatus('loading')
    setBatchError('')
    try {
      const res = await fetch('/api/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, sizes: batchSizes }),
      })
      if (!res.ok) throw new Error(await res.text())
      const blob = await res.blob()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href = url
      a.download = 'frame-batch.zip'
      a.click()
      URL.revokeObjectURL(url)
      setBatchStatus('done')
    } catch (e) {
      setBatchError(e instanceof Error ? e.message : 'unknown error')
      setBatchStatus('error')
    }
  }, [batchJson, batchSizes])

  const toggleSize = useCallback((id: string) => {
    setBatchSizes(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }, [])

  const handleDownloadAll = useCallback(async () => {
    setDownloadAllStatus('loading')
    try {
      const res = await fetch('/api/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [config], sizes: SIZES.map(s => s.id) }),
      })
      if (!res.ok) throw new Error(await res.text())
      const blob = await res.blob()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href = url
      a.download = `${config.title.toLowerCase().replace(/\s+/g, '-')}-all-sizes.zip`
      a.click()
      URL.revokeObjectURL(url)
      setDownloadAllStatus('idle')
    } catch {
      setDownloadAllStatus('idle')
    }
  }, [config])

  const update = useCallback((key: keyof ArtworkConfig, value: string) => {
    startTransition(() => setConfig(prev => ({ ...prev, [key]: value })))
  }, [])

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <span className={styles.wordmark}>FRAME</span>
        <span className={styles.tagline}>server-side panel artwork editor</span>
      </header>

      <div className={styles.layout}>
        {/* ── Editor ──────────────────────────────────────────────── */}
        <aside className={styles.editor}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="title">title</label>
            <input id="title" className={styles.input} value={config.title}
              onChange={e => update('title', e.target.value)} placeholder="Show or film title" />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="subtitle">subtitle</label>
            <input id="subtitle" className={styles.input} value={config.subtitle ?? ''}
              onChange={e => update('subtitle', e.target.value)} placeholder="Tagline or episode description" />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="genre">genre tag</label>
            <input id="genre" className={styles.input} value={config.genre ?? ''}
              onChange={e => update('genre', e.target.value)} placeholder="Drama, Comedy, Sci-Fi…" />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="accent">accent color</label>
            <div className={styles.colorRow}>
              <input id="accent" type="color" className={styles.colorPicker}
                value={config.accentColor} onChange={e => update('accentColor', e.target.value)} />
              <input className={styles.input} value={config.accentColor}
                onChange={e => update('accentColor', e.target.value)} placeholder="#e63946" maxLength={7} />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="opacity">
              tint intensity
              <span className={styles.sliderValue}>{Math.round((config.accentOpacity ?? 0.4) * 100)}%</span>
            </label>
            <input
              id="opacity"
              type="range"
              className={styles.slider}
              min={0} max={1} step={0.01}
              value={config.accentOpacity ?? 0.4}
              onChange={e => {
                const v = parseFloat(e.target.value)
                startTransition(() => setConfig(prev => ({ ...prev, accentOpacity: v })))
              }}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="bg">background image URL</label>
            <input id="bg" className={styles.input} value={config.backgroundImage ?? ''}
              onChange={e => update('backgroundImage', e.target.value)} placeholder="https://…" />
            <p className={styles.hint}>Any public image URL. Works best with movie stills.</p>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>api payload</label>
            <pre className={styles.json}>{JSON.stringify(config, null, 2)}</pre>
          </div>
        </aside>

        {/* ── Previews ─────────────────────────────────────────────── */}
        <main className={styles.previews}>
          <div className={styles.previewsHeader}>
            <span>output — {SIZES.length} sizes from one template{isPending ? ' …' : ''}</span>
            <button
              className={styles.downloadAllBtn}
              onClick={handleDownloadAll}
              disabled={downloadAllStatus === 'loading'}
            >
              {downloadAllStatus === 'loading' ? '↯ rendering…' : '↓ download all sizes'}
            </button>
          </div>
          <div className={styles.previewGrid}>
            {SIZES.map(size => (
              <PreviewCard key={size.id} config={debouncedConfig} size={size} />
            ))}
          </div>
        </main>
      </div>

      {/* ── Batch mode ───────────────────────────────────────────────── */}
      <section className={styles.batch}>
        <div className={styles.batchHeader}>
          <span className={styles.batchTitle}>batch mode</span>
          <span className={styles.batchDesc}>
            paste an array of configs → download a .zip with all artworks
          </span>
        </div>

        <div className={styles.batchLayout}>
          <div className={styles.batchEditorCol}>
            <label className={styles.label}>configs (JSON array)</label>
            <textarea
              className={styles.batchTextarea}
              value={batchJson}
              onChange={e => setBatchJson(e.target.value)}
              spellCheck={false}
              rows={14}
            />
          </div>

          <div className={styles.batchControlCol}>
            <div className={styles.field}>
              <label className={styles.label}>output sizes</label>
              <div className={styles.sizeToggles}>
                {SIZES.map(size => (
                  <button
                    key={size.id}
                    className={`${styles.sizeToggle} ${batchSizes.includes(size.id) ? styles.sizeToggleActive : ''}`}
                    onClick={() => toggleSize(size.id)}
                    type="button"
                  >
                    {size.label}
                    <span className={styles.sizeToggleDims}>{size.aspect}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              className={styles.batchBtn}
              onClick={handleBatchDownload}
              disabled={batchStatus === 'loading' || batchSizes.length === 0}
            >
              {batchStatus === 'loading' ? '↯ rendering…' : '↓ download .zip'}
            </button>

            {batchStatus === 'done' && (
              <p className={styles.batchSuccess}>✓ zip downloaded</p>
            )}
            {batchStatus === 'error' && (
              <p className={styles.batchErr}>! {batchError}</p>
            )}

            <div className={styles.batchApiNote}>
              <p className={styles.label}>api</p>
              <code className={styles.batchCode}>{`POST /api/batch`}</code>
              <code className={styles.batchCode}>{`{ items: Config[], sizes: string[] }`}</code>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
