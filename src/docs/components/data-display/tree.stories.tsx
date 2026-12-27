import { FileTextIcon, FolderIcon, MusicNotesIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Tree, type TreeNode } from '../../../components/ui/tree'
import { venues } from '../../_shared/tree-data'

const meta = {
  title: 'Components/Data display/Tree',
  component: Tree,
  tags: ['beta'],
  args: {
    nodes: venues,
    label: 'Venues',
    defaultExpandedKeys: ['lisbon', 'cais'],
    selectable: true,
    multiple: false,
    checkable: false,
    showLine: false,
    size: 'medium',
  },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] }, nodes: { control: false } },
  render: (args) => (
    <div className="max-w-sm rounded-2xl border-2 border-border bg-card p-2">
      <Tree {...args} />
    </div>
  ),
} satisfies Meta<typeof Tree>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

function Checkable() {
  const [checked, setChecked] = useState<string[]>(['musicbox', 'titanic'])
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <div className="rounded-2xl border-2 border-border bg-card p-2">
        <Tree
          nodes={venues}
          label="Venues to follow"
          checkable
          selectable={false}
          defaultExpandedKeys={['lisbon', 'cais', 'alfama']}
          checkedKeys={checked}
          onCheck={setChecked}
        />
      </div>
      <p className="m-0 text-xs text-muted-foreground">
        Checked: <code>{checked.join(', ') || 'none'}</code>
      </p>
    </div>
  )
}

export const CheckableStory: Story = { name: 'Checkable', render: () => <Checkable /> }

function MultipleSelection() {
  const [selected, setSelected] = useState<string[]>(['damas'])
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <div className="rounded-2xl border-2 border-border bg-card p-2">
        <Tree
          nodes={venues}
          label="Venues"
          multiple
          defaultExpandedKeys={['lisbon', 'alfama']}
          selectedKeys={selected}
          onSelect={setSelected}
          showLine
        />
      </div>
      <p className="m-0 text-xs text-muted-foreground">
        Selected: <code>{selected.join(', ') || 'none'}</code>
      </p>
    </div>
  )
}

export const Multiple: Story = { name: 'Multiple selection and lines', render: () => <MultipleSelection /> }

const files: TreeNode[] = [
  {
    key: 'playlists',
    title: 'Playlists',
    icon: <FolderIcon weight="duotone" className="size-4" />,
    children: [
      { key: 'warm-up', title: 'Warm-up.m3u', icon: <MusicNotesIcon className="size-4" /> },
      { key: 'social', title: 'Social night.m3u', icon: <MusicNotesIcon className="size-4" /> },
    ],
  },
  { key: 'readme', title: 'Read me.txt', icon: <FileTextIcon className="size-4" /> },
]

export const Icons: Story = {
  render: () => (
    <div className="max-w-sm rounded-2xl border-2 border-border bg-card p-2">
      <Tree nodes={files} label="Files" size="small" defaultExpandedKeys={['playlists']} />
    </div>
  ),
}

function LazyTree() {
  const [nodes, setNodes] = useState<TreeNode[]>([
    { key: 'portugal', title: 'Portugal' },
    { key: 'spain', title: 'Spain' },
    { key: 'andorra', title: 'Andorra', isLeaf: true },
  ])
  const loadData = (node: TreeNode) =>
    new Promise<void>((resolve) =>
      setTimeout(() => {
        const children = ['North', 'Centre', 'South'].map((part) => ({
          key: `${node.key}-${part}`,
          title: `${part} of ${typeof node.title === 'string' ? node.title : String(node.key)}`,
          isLeaf: true,
        }))
        setNodes((current) => current.map((item) => (item.key === node.key ? { ...item, children } : item)))
        resolve()
      }, 800),
    )
  return (
    <div className="max-w-sm rounded-2xl border-2 border-border bg-card p-2">
      <Tree nodes={nodes} label="Regions" loadData={loadData} />
    </div>
  )
}

export const LoadData: Story = { name: 'Loading children', render: () => <LazyTree /> }
