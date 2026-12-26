import { type DragEvent, type ReactNode, type SVGProps, useEffect, useId, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { Button, IconButton } from './button'
import { XIcon } from './icons'
import { ProgressBar } from './progress-bar'

const UploadIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 15V4M7 9l5-5 5 5M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
  </svg>
)

const FileIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
  </svg>
)

export type UploadStatus = 'ready' | 'uploading' | 'done' | 'error'

export type UploadFile = {
  id: string
  file: File
  status: UploadStatus
  /** 0–100 while uploading. */
  progress?: number
  /** Why it was rejected or failed. */
  error?: string
  /** Turned down before uploading (type, size or count): it cannot be retried. */
  rejected?: boolean
  /** Picture preview (an object URL), with `listType="picture"`. */
  previewUrl?: string
}

export type UploadRequest = {
  file: File
  /** Report progress from 0 to 100. */
  onProgress: (percent: number) => void
  /** Aborted when the user removes the file during the upload. */
  signal: AbortSignal
}

export type UploadMessages = {
  tooLarge: (maxSize: string) => string
  wrongType: string
  tooMany: (maxCount: number) => string
  failed: string
  uploaded: (name: string) => string
  removed: (name: string) => string
}

const defaultMessages: UploadMessages = {
  tooLarge: (max) => `Larger than ${max}.`,
  wrongType: 'This type of file is not accepted.',
  tooMany: (max) => `Only ${max} file${max === 1 ? '' : 's'} allowed.`,
  failed: 'Upload failed.',
  uploaded: (name) => `${name} uploaded.`,
  removed: (name) => `${name} removed.`,
}

export type UploadProps = {
  /** Text of the button, or the main line of the drop zone. */
  label?: ReactNode
  /** A hint under the button or in the zone, e.g. the accepted types and size. */
  hint?: ReactNode
  /** `button` (default) or a drag-and-drop `dropzone`. */
  variant?: 'button' | 'dropzone'
  /** `text` lists names; `picture` adds a thumbnail for images. */
  listType?: 'text' | 'picture'
  /** File types, as in `<input accept>`: `image/*`, `.pdf`… Also checked on drop. */
  accept?: string
  multiple?: boolean
  /** Most files in the list. With 1, a new file replaces the old one. */
  maxCount?: number
  /** Largest file, in bytes. */
  maxSize?: number
  disabled?: boolean
  /** Files already in the list. */
  defaultFiles?: UploadFile[]
  /** Called with the whole list after every change. */
  onChange?: (files: UploadFile[]) => void
  /**
   * Uploads one file. Resolve when it is done, throw (or reject) when it fails. Without it, files stay `ready` in the
   * list, e.g. to send them with a form (`name`).
   */
  upload?: (request: UploadRequest) => Promise<void>
  /** Sends the files with a native form submit, under this name. */
  name?: string
  messages?: Partial<UploadMessages>
  removeLabel?: (name: string) => string
  retryText?: string
  className?: string
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`
}

/** Whether a file matches an `accept` list (`image/*`, `.pdf`, `application/json`). */
function accepts(file: File, accept: string | undefined) {
  if (!accept) return true
  const name = file.name.toLowerCase()
  return accept.split(',').some((raw) => {
    const rule = raw.trim().toLowerCase()
    if (rule.startsWith('.')) return name.endsWith(rule)
    if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1))
    return file.type === rule
  })
}

let counter = 0
const newId = () => `upload-${Date.now()}-${counter++}`

/**
 * Picks files with a button or by dropping them on a zone, and lists them with their progress. It checks type, size and
 * count before anything is uploaded, uploads each file with your `upload` function, and lets the user remove or retry
 * one. Changes are announced to screen readers.
 */
export function Upload({
  label = 'Upload',
  hint,
  variant = 'button',
  listType = 'text',
  accept,
  multiple = false,
  maxCount,
  maxSize,
  disabled = false,
  defaultFiles = [],
  onChange,
  upload,
  name,
  messages: givenMessages,
  removeLabel = (fileName) => `Remove ${fileName}`,
  retryText = 'Retry',
  className,
}: UploadProps) {
  const messages = { ...defaultMessages, ...givenMessages }
  const [files, setFiles] = useState<UploadFile[]>(defaultFiles)
  const [announcement, setAnnouncement] = useState('')
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const controllers = useRef(new Map<string, AbortController>())
  const filesRef = useRef(files)
  const hintId = useId()

  const commit = (update: (current: UploadFile[]) => UploadFile[]) => {
    const next = update(filesRef.current)
    filesRef.current = next
    setFiles(next)
    onChange?.(next)
  }
  const patch = (id: string, changes: Partial<UploadFile>) =>
    commit((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)))

  // Object URLs of the previews are freed when the component goes away.
  useEffect(
    () => () => {
      for (const item of filesRef.current) if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
      for (const controller of controllers.current.values()) controller.abort()
    },
    [],
  )

  // With `name`, the native input holds the accepted files, so a form submit sends them.
  useEffect(() => {
    if (!name || !inputRef.current) return
    const transfer = new DataTransfer()
    for (const item of files) if (item.status !== 'error') transfer.items.add(item.file)
    inputRef.current.files = transfer.files
  }, [files, name])

  const start = (item: UploadFile) => {
    if (!upload) return
    const controller = new AbortController()
    controllers.current.set(item.id, controller)
    patch(item.id, { status: 'uploading', progress: 0, error: undefined })
    upload({
      file: item.file,
      signal: controller.signal,
      onProgress: (percent) => !controller.signal.aborted && patch(item.id, { progress: Math.max(0, Math.min(100, percent)) }),
    }).then(
      () => {
        if (controller.signal.aborted) return
        patch(item.id, { status: 'done', progress: 100 })
        setAnnouncement(messages.uploaded(item.file.name))
      },
      (reason: unknown) => {
        if (controller.signal.aborted) return
        const error = reason instanceof Error && reason.message ? reason.message : messages.failed
        patch(item.id, { status: 'error', error })
        setAnnouncement(`${item.file.name}: ${error}`)
      },
    )
  }

  const add = (picked: File[]) => {
    if (disabled || picked.length === 0) return
    const chosen = multiple ? picked : picked.slice(0, 1)
    const replacing = maxCount === 1 || !multiple
    const kept = replacing ? [] : filesRef.current
    if (replacing) for (const item of filesRef.current) remove(item, false)
    const room = maxCount === undefined ? Infinity : maxCount - kept.filter((item) => item.status !== 'error').length
    const added: UploadFile[] = chosen.map((file, index) => {
      const error = !accepts(file, accept)
        ? messages.wrongType
        : maxSize !== undefined && file.size > maxSize
          ? messages.tooLarge(formatBytes(maxSize))
          : index >= room
            ? messages.tooMany(maxCount ?? 0)
            : undefined
      return {
        id: newId(),
        file,
        status: error ? 'error' : upload ? 'uploading' : 'ready',
        error,
        rejected: Boolean(error),
        previewUrl: listType === 'picture' && !error && file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      }
    })
    commit(() => [...kept, ...added])
    const rejected = added.filter((item) => item.error)
    if (rejected.length) setAnnouncement(rejected.map((item) => `${item.file.name}: ${item.error}`).join(' '))
    for (const item of added) if (!item.error) start(item)
  }

  function remove(item: UploadFile, announce = true) {
    controllers.current.get(item.id)?.abort()
    controllers.current.delete(item.id)
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
    commit((current) => current.filter((other) => other.id !== item.id))
    if (announce) setAnnouncement(messages.removed(item.file.name))
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    add([...event.dataTransfer.files])
  }
  const onDragOver = (event: DragEvent) => {
    if (disabled) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
    setDragging(true)
  }
  const open = () => inputRef.current?.click()

  return (
    <div className={cn('flex w-full max-w-md flex-col gap-3', className)}>
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(event) => {
          // Read the picked files before resetting, so picking the same file again still fires a change.
          const picked = [...(event.target.files ?? [])]
          if (!name) event.target.value = ''
          add(picked)
        }}
      />
      {variant === 'dropzone' ? (
        <button
          type="button"
          disabled={disabled}
          aria-describedby={hint ? hintId : undefined}
          onClick={open}
          onDragOver={onDragOver}
          onDragEnter={onDragOver}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none',
            dragging ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-muted-foreground/40 hover:bg-accent',
          )}
        >
          <UploadIcon className={cn('size-8', dragging ? 'text-primary-ink' : 'text-muted-foreground')} />
          <span className="font-bold">{label}</span>
          {hint && (
            <span id={hintId} className="text-sm text-muted-foreground">
              {hint}
            </span>
          )}
        </button>
      ) : (
        <div className="flex flex-col items-start gap-1.5">
          <Button
            variant="secondary"
            disabled={disabled}
            onClick={open}
            aria-describedby={hint ? hintId : undefined}
            startIcon={<UploadIcon className="size-5" />}
          >
            {label}
          </Button>
          {hint && (
            <span id={hintId} className="text-xs text-muted-foreground">
              {hint}
            </span>
          )}
        </div>
      )}

      {files.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {files.map((item) => (
            <li
              key={item.id}
              className={cn(
                'flex items-center gap-3 rounded-xl border-2 bg-card px-3 py-2',
                item.status === 'error' ? 'border-destructive' : 'border-border',
              )}
            >
              {listType === 'picture' && item.previewUrl ? (
                <img src={item.previewUrl} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
              ) : (
                <span
                  className={cn(
                    'flex shrink-0 items-center justify-center rounded-lg bg-muted',
                    listType === 'picture' ? 'size-12' : 'size-9',
                    item.status === 'error' ? 'text-destructive-ink' : 'text-muted-foreground',
                  )}
                >
                  <FileIcon className="size-5" />
                </span>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  <span className="truncate text-sm font-bold">{item.file.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatBytes(item.file.size)}</span>
                </div>
                {item.status === 'uploading' && (
                  <ProgressBar label={`Uploading ${item.file.name}`} value={item.progress ?? 0} className="max-w-none" />
                )}
                {item.status === 'error' && <span className="text-xs font-bold text-destructive-ink">{item.error}</span>}
              </div>
              {item.status === 'error' && upload && !item.rejected && (
                <Button size="small" variant="ghost" onClick={() => start(item)}>
                  {retryText}
                </Button>
              )}
              <IconButton
                size="small"
                label={removeLabel(item.file.name)}
                icon={<XIcon className="size-4" />}
                onClick={() => remove(item)}
              />
            </li>
          ))}
        </ul>
      )}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
