import {
  createContext,
  type ImgHTMLAttributes,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import {
  ArrowClockwiseIcon,
  ArrowCounterClockwiseIcon,
  CaretLeftIcon,
  CaretRightIcon,
  EyeIcon,
  ImageIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  XIcon,
} from './icons'
import { Modal } from './modal'

export type PreviewImage = { src: string; alt: string }

export type ImagePreviewTexts = {
  closeLabel?: string
  zoomInLabel?: string
  zoomOutLabel?: string
  rotateLeftLabel?: string
  rotateRightLabel?: string
  previousLabel?: string
  nextLabel?: string
  /** Name of the preview dialog. */
  previewLabel?: string
}

const MIN_ZOOM = 0.5
const MAX_ZOOM = 4

type ImagePreviewProps = ImagePreviewTexts & {
  images: readonly PreviewImage[]
  index: number
  onIndexChange: (index: number) => void
  open: boolean
  onClose: () => void
}

/** The lightbox: the picture large, with zoom, rotation, and previous/next for a group. */
function ImagePreview({
  images,
  index,
  onIndexChange,
  open,
  onClose,
  closeLabel = 'Close',
  zoomInLabel = 'Zoom in',
  zoomOutLabel = 'Zoom out',
  rotateLeftLabel = 'Rotate left',
  rotateRightLabel = 'Rotate right',
  previousLabel = 'Previous image',
  nextLabel = 'Next image',
  previewLabel = 'Image preview',
}: ImagePreviewProps) {
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const image = images[index]
  const many = images.length > 1

  // Each image starts unzoomed and upright.
  useEffect(() => {
    setZoom(1)
    setRotation(0)
  }, [index, open])

  const zoomBy = useCallback((factor: number) => setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z * factor))), [])
  const go = (step: number) => onIndexChange((index + step + images.length) % images.length)
  const tool = 'bg-black/50 text-white hover:bg-black/70 disabled:opacity-40'

  return (
    <Modal
      open={open}
      onClose={onClose}
      label={image ? `${previewLabel}: ${image.alt}` : previewLabel}
      className="size-full max-h-none p-0 backdrop:bg-black/85"
    >
      {image && (
        <div
          className="relative flex size-full items-center justify-center overflow-hidden text-white"
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft' && many) go(-1)
            else if (event.key === 'ArrowRight' && many) go(1)
            else if (event.key === '+' || event.key === '=') zoomBy(1.25)
            else if (event.key === '-') zoomBy(0.8)
            else return
            event.preventDefault()
          }}
          onWheel={(event) => zoomBy(event.deltaY < 0 ? 1.1 : 0.9)}
          // A click on the empty area around the picture closes, like a click on a backdrop.
          onClick={(event) => event.target === event.currentTarget && onClose()}
        >
          <img
            src={image.src}
            alt={image.alt}
            draggable={false}
            className="max-h-[85vh] max-w-[90vw] object-contain transition-transform duration-200 select-none motion-reduce:transition-none"
            style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }}
          />
          <div className="pointer-events-none absolute top-3 right-3 left-3 flex items-center justify-between gap-2 *:pointer-events-auto">
            <span className="rounded-full bg-black/50 px-3 py-1 text-sm font-bold tabular-nums">
              {many ? `${index + 1} / ${images.length}` : ''}
            </span>
            <IconButton label={closeLabel} icon={<XIcon className="size-5" />} onClick={onClose} className={tool} autoFocus />
          </div>
          {many && (
            <>
              <IconButton
                label={previousLabel}
                icon={<CaretLeftIcon className="size-6" />}
                onClick={() => go(-1)}
                className={cn('absolute top-1/2 left-3 -translate-y-1/2', tool)}
              />
              <IconButton
                label={nextLabel}
                icon={<CaretRightIcon className="size-6" />}
                onClick={() => go(1)}
                className={cn('absolute top-1/2 right-3 -translate-y-1/2', tool)}
              />
            </>
          )}
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-2xl bg-black/50 p-1">
            <IconButton
              label={zoomOutLabel}
              icon={<MagnifyingGlassMinusIcon className="size-5" />}
              disabled={zoom <= MIN_ZOOM}
              onClick={() => zoomBy(0.8)}
              className={tool}
            />
            <IconButton
              label={zoomInLabel}
              icon={<MagnifyingGlassPlusIcon className="size-5" />}
              disabled={zoom >= MAX_ZOOM}
              onClick={() => zoomBy(1.25)}
              className={tool}
            />
            <IconButton
              label={rotateLeftLabel}
              icon={<ArrowCounterClockwiseIcon className="size-5" />}
              onClick={() => setRotation((r) => r - 90)}
              className={tool}
            />
            <IconButton
              label={rotateRightLabel}
              icon={<ArrowClockwiseIcon className="size-5" />}
              onClick={() => setRotation((r) => r + 90)}
              className={tool}
            />
          </div>
        </div>
      )}
    </Modal>
  )
}

type GroupContextValue = {
  /** Adds or updates an image, keeping its place in the order. */
  set: (id: string, image: PreviewImage) => void
  remove: (id: string) => void
  open: (id: string) => void
}

const PreviewGroupContext = createContext<GroupContextValue | null>(null)

export type ImagePreviewGroupProps = ImagePreviewTexts & {
  /** Images, anywhere inside; their previews share one lightbox with previous/next. */
  children: ReactNode
}

/** Groups Images so the preview moves between them, e.g. the photos of an event. */
export function ImagePreviewGroup({ children, ...texts }: ImagePreviewGroupProps) {
  const [items, setItems] = useState<{ id: string; image: PreviewImage }[]>([])
  const [current, setCurrent] = useState<number | null>(null)
  const itemsRef = useRef(items)
  itemsRef.current = items
  const value = useMemo<GroupContextValue>(
    () => ({
      set: (id, image) =>
        setItems((list) =>
          list.some((item) => item.id === id) ? list.map((item) => (item.id === id ? { id, image } : item)) : [...list, { id, image }],
        ),
      remove: (id) => setItems((list) => list.filter((item) => item.id !== id)),
      open: (id) => setCurrent(itemsRef.current.findIndex((item) => item.id === id)),
    }),
    [],
  )
  return (
    <PreviewGroupContext value={value}>
      {children}
      <ImagePreview
        {...texts}
        images={items.map((item) => item.image)}
        index={current ?? 0}
        onIndexChange={setCurrent}
        open={current !== null && current >= 0}
        onClose={() => setCurrent(null)}
      />
    </PreviewGroupContext>
  )
}

export type ImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'placeholder' | 'className'> &
  ImagePreviewTexts & {
    src: string
    /** Alt text; also the name of the preview button and dialog. */
    alt: string
    /** Shown when `src` fails to load. Without it, a muted box with an image icon. */
    fallback?: string
    /** While loading: `true` for a pulsing block, or your own node, e.g. a tiny blurred version. */
    placeholder?: boolean | ReactNode
    /** Opens a larger view on click (default). `{ src }` previews a larger file than the thumbnail. */
    preview?: boolean | { src: string }
    /** Text on the hover overlay. */
    previewHint?: ReactNode
    /** Classes of the frame: its size and corners. */
    className?: string
    /** Classes of the `<img>`, e.g. `object-contain`. */
    imgClassName?: string
  }

/** A picture with a loading placeholder, a fallback, and a preview that opens large with zoom and rotation. */
export function Image({
  src,
  alt,
  fallback,
  placeholder = true,
  preview = true,
  previewHint = 'Preview',
  className,
  imgClassName,
  closeLabel,
  zoomInLabel,
  zoomOutLabel,
  rotateLeftLabel,
  rotateRightLabel,
  previousLabel,
  nextLabel,
  previewLabel,
  onLoad,
  onError,
  ...imgProps
}: ImageProps) {
  const texts = { closeLabel, zoomInLabel, zoomOutLabel, rotateLeftLabel, rotateRightLabel, previousLabel, nextLabel, previewLabel }
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const [usedFallback, setUsedFallback] = useState(false)
  const [open, setOpen] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  const id = useId()
  const group = useContext(PreviewGroupContext)
  const previewSrc = typeof preview === 'object' ? preview.src : src
  const canPreview = preview !== false && status !== 'error'

  // On a new src: start over. A cached (or data URL) image may have loaded before React attached onLoad.
  useLayoutEffect(() => {
    setUsedFallback(false)
    const img = imgRef.current
    setStatus(img?.complete && img.naturalWidth > 0 ? 'loaded' : 'loading')
  }, [src])

  // In a group: joins it on mount and leaves on unmount; changes update it in place, so the order stays.
  const inGroup = group !== null && preview !== false
  useEffect(() => {
    if (inGroup) group.set(id, { src: previewSrc, alt })
  }, [inGroup, group, id, previewSrc, alt])
  useEffect(() => {
    if (inGroup) return () => group.remove(id)
  }, [inGroup, group, id])

  const shown = usedFallback && fallback ? fallback : src
  const picture = (
    <>
      {status === 'loading' &&
        placeholder !== false &&
        (placeholder === true ? <span aria-hidden="true" className="absolute inset-0 animate-pulse bg-neutral" /> : placeholder)}
      {status === 'error' ? (
        <span role="img" aria-label={alt} className="flex size-full min-h-16 items-center justify-center bg-muted text-muted-foreground">
          <ImageIcon className="size-8" />
        </span>
      ) : (
        <img
          ref={imgRef}
          src={shown}
          alt={alt}
          onLoad={(event) => {
            setStatus('loaded')
            onLoad?.(event)
          }}
          onError={(event) => {
            if (fallback && !usedFallback) setUsedFallback(true)
            else setStatus('error')
            onError?.(event)
          }}
          className={cn(
            'block size-full object-cover transition-opacity duration-200 motion-reduce:transition-none',
            status === 'loading' ? 'opacity-0' : 'opacity-100',
            imgClassName,
          )}
          {...imgProps}
        />
      )}
    </>
  )

  const frame = cn('relative inline-block overflow-hidden rounded-xl align-middle', className)
  if (!canPreview)
    return (
      <span data-image="" className={frame}>
        {picture}
      </span>
    )
  return (
    <>
      <button
        type="button"
        data-image=""
        onClick={() => (group ? group.open(id) : setOpen(true))}
        className={cn(frame, 'group cursor-zoom-in p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring')}
      >
        {picture}
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-bold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:items-end [@media(hover:none)]:justify-end [@media(hover:none)]:bg-transparent [@media(hover:none)]:p-2 [@media(hover:none)]:opacity-100"
        >
          {/* Touch screens have no hover: the hint stays visible as a small badge in the corner. */}
          <span className="flex items-center gap-1.5 [@media(hover:none)]:rounded-full [@media(hover:none)]:bg-black/55 [@media(hover:none)]:p-1.5">
            <EyeIcon className="size-5" />
            <span className="[@media(hover:none)]:sr-only">{previewHint}</span>
          </span>
        </span>
      </button>
      {!group && (
        <ImagePreview
          {...texts}
          images={[{ src: previewSrc, alt }]}
          index={0}
          onIndexChange={() => {}}
          open={open}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
