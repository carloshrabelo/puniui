import { type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'

export type WatermarkProps = {
  /** Text of the mark; an array draws one line per item. */
  content?: string | readonly string[]
  /** A picture instead of the text (it must allow cross-origin use, or be on the same site). */
  image?: string
  /** Size of the picture, in px. */
  imageWidth?: number
  imageHeight?: number
  /** Angle, in degrees. */
  rotate?: number
  /** Space between marks, in px: [horizontal, vertical]. */
  gap?: readonly [number, number]
  fontSize?: number
  fontWeight?: number
  /** Any CSS colour. The theme's foreground at low opacity by default, so it follows dark mode. */
  color?: string
  /** Covers the whole screen instead of the children. */
  fullPage?: boolean
  zIndex?: number
  children?: ReactNode
  className?: string
}

/**
 * Tiles a faint text or picture over its children (or the whole page), e.g. "Draft" or a user's name on a confidential
 * screen. The mark is drawn with the theme's font on a canvas, and comes back if someone deletes or restyles it in the
 * browser's tools. It only discourages copying: anyone determined can still remove it.
 */
export function Watermark({
  content,
  image,
  imageWidth = 120,
  imageHeight = 64,
  rotate = -22,
  gap = [100, 100],
  fontSize = 16,
  fontWeight = 700,
  color,
  fullPage = false,
  zIndex = 9,
  children,
  className,
}: WatermarkProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  // Redraws when the theme changes (the `dark` class on <html>), so the default colour follows it.
  const [theme, setTheme] = useState(0)
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme((value) => value + 1))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])
  const lines = content === undefined ? [] : typeof content === 'string' ? [content] : [...content]
  const key = JSON.stringify([lines, image, imageWidth, imageHeight, rotate, gap, fontSize, fontWeight, color, fullPage, zIndex, theme])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let cancelled = false
    let mark: HTMLDivElement | null = null
    let markStyle = ''
    let observer: MutationObserver | null = null

    const place = () => {
      if (cancelled || !markStyle) return
      mark?.remove()
      mark = document.createElement('div')
      mark.setAttribute('aria-hidden', 'true')
      mark.setAttribute('style', markStyle)
      ;(fullPage ? document.body : root).appendChild(mark)
    }

    const draw = async () => {
      await document.fonts?.ready
      const styles = getComputedStyle(root)
      const ratio = window.devicePixelRatio || 1
      const font = `${fontWeight} ${fontSize}px ${styles.getPropertyValue('--font-sans') || styles.fontFamily}`
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      if (!context) return

      // Size of one mark, before rotation.
      let width = imageWidth
      let height = imageHeight
      let picture: HTMLImageElement | null = null
      if (image) {
        picture = new Image()
        picture.crossOrigin = 'anonymous'
        picture.src = image
        try {
          await picture.decode()
        } catch {
          picture = null
        }
      }
      if (!picture) {
        context.font = font
        width = Math.max(1, ...lines.map((line) => context.measureText(line).width))
        height = lines.length * fontSize * 1.4
      }

      const [gapX, gapY] = gap
      const tileWidth = width + gapX
      const tileHeight = height + gapY
      canvas.width = tileWidth * ratio
      canvas.height = tileHeight * ratio
      context.scale(ratio, ratio)
      context.translate(tileWidth / 2, tileHeight / 2)
      context.rotate((rotate * Math.PI) / 180)
      if (picture) {
        context.globalAlpha = 0.15
        context.drawImage(picture, -width / 2, -height / 2, width, height)
      } else {
        context.font = font
        if (color) context.fillStyle = color
        else {
          context.fillStyle = styles.getPropertyValue('--foreground').trim() || 'rgb(128, 128, 128)'
          context.globalAlpha = 0.15
        }
        context.textAlign = 'center'
        context.textBaseline = 'middle'
        lines.forEach((line, index) => context.fillText(line, 0, (index - (lines.length - 1) / 2) * fontSize * 1.4))
      }

      markStyle = [
        `position: ${fullPage ? 'fixed' : 'absolute'}`,
        'inset: 0',
        // Follows the rounded corners of the wrapper (give it the same `rounded-*` as the content).
        'border-radius: inherit',
        `z-index: ${zIndex}`,
        'pointer-events: none',
        `background-image: url(${canvas.toDataURL()})`,
        `background-size: ${tileWidth}px ${tileHeight}px`,
        'background-repeat: repeat',
        'display: block',
        'visibility: visible',
        'opacity: 1',
      ].join('; ')
      if (cancelled) return
      place()

      // Put the mark back when it is removed, or its style or attributes are changed.
      observer = new MutationObserver((mutations) => {
        const touched = mutations.some(
          (mutation) =>
            (mutation.type === 'attributes' && mutation.target === mark) ||
            (mutation.type === 'childList' && [...mutation.removedNodes].includes(mark as Node)),
        )
        if (touched) place()
      })
      observer.observe(fullPage ? document.body : root, { childList: true, attributes: true, subtree: true })
    }

    void draw()
    return () => {
      cancelled = true
      observer?.disconnect()
      mark?.remove()
    }
    // `key` stands for every input of the drawing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      {children}
    </div>
  )
}
