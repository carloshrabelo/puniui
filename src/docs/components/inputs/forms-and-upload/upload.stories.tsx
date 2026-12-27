import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../../components/ui/button'
import { Upload, type UploadFile, type UploadRequest } from '../../../../components/ui/upload'

/** A pretend upload: about two seconds of progress; files with "fail" in the name fail halfway. */
function fakeUpload({ file, onProgress, signal }: UploadRequest) {
  return new Promise<void>((resolve, reject) => {
    let percent = 0
    const timer = setInterval(() => {
      percent += 10
      onProgress(percent)
      if (file.name.toLowerCase().includes('fail') && percent >= 50) {
        clearInterval(timer)
        reject(new Error('The server refused the file.'))
      } else if (percent >= 100) {
        clearInterval(timer)
        resolve()
      }
    }, 200)
    signal.addEventListener('abort', () => clearInterval(timer))
  })
}

const meta = {
  title: 'Components/Inputs/Forms & upload/Upload',
  component: Upload,
  tags: ['beta'],
  args: {
    label: 'Upload a flyer',
    hint: 'PNG or JPG, up to 2 MB.',
    variant: 'button',
    listType: 'text',
    accept: 'image/png,image/jpeg',
    multiple: false,
    maxSize: 2 * 1024 * 1024,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['button', 'dropzone'] },
    listType: { control: 'inline-radio', options: ['text', 'picture'] },
  },
  render: (args) => <Upload key={`${args.variant}${args.listType}${args.multiple}`} {...args} upload={fakeUpload} />,
} satisfies Meta<typeof Upload>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Dropzone: Story = {
  render: () => (
    <Upload
      variant="dropzone"
      label="Drop photos here, or click to choose"
      hint="Up to 5 images, 2 MB each. A name with “fail” shows a failed upload."
      accept="image/*"
      multiple
      maxCount={5}
      maxSize={2 * 1024 * 1024}
      listType="picture"
      upload={fakeUpload}
    />
  ),
}

export const Pictures: Story = {
  render: () => <Upload label="Add a cover" accept="image/*" listType="picture" maxCount={1} upload={fakeUpload} />,
}

function WithForm() {
  const [sent, setSent] = useState<string[] | null>(null)
  const [files, setFiles] = useState<UploadFile[]>([])
  return (
    <form
      className="flex max-w-md flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(new FormData(event.currentTarget).getAll('documents').map((file) => (file as File).name))
      }}
    >
      <Upload label="Attach documents" name="documents" accept=".pdf,.txt" multiple onChange={setFiles} hint="PDF or text files." />
      <Button type="submit" disabled={files.length === 0}>
        Send
      </Button>
      {sent && (
        <p role="status" className="m-0 text-sm">
          The form sent: {sent.join(', ') || 'nothing'}
        </p>
      )}
    </form>
  )
}

export const InAForm: Story = { name: 'In a form', render: () => <WithForm /> }
