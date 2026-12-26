import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Pagination } from '../../../components/ui/pagination'

const meta = {
  title: 'Components/Navigation/Pagination',
  component: Pagination,
  tags: ['beta'],
  args: {
    count: 10,
    page: 1,
    siblingCount: 1,
    boundaryCount: 1,
    showFirstButton: false,
    showLastButton: false,
    size: 'medium',
    disabled: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    page: { control: false },
    renderLink: { control: false },
  },
  render: function Render(args) {
    const [page, setPage] = useState(5)
    return <Pagination {...args} page={page} onChange={setPage} />
  },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const FirstAndLast: Story = { name: 'First and last buttons', args: { showFirstButton: true, showLastButton: true } }

export const Ranges: Story = {
  render: function Render() {
    const [page, setPage] = useState(12)
    return (
      <div className="flex flex-col gap-3">
        <Pagination count={24} page={page} onChange={setPage} />
        <Pagination count={24} page={page} onChange={setPage} siblingCount={0} />
        <Pagination count={24} page={page} onChange={setPage} siblingCount={2} boundaryCount={2} />
      </div>
    )
  },
}

export const Sizes: Story = {
  render: function Render() {
    const [page, setPage] = useState(2)
    return (
      <div className="flex flex-col gap-3">
        <Pagination count={6} page={page} onChange={setPage} size="small" />
        <Pagination count={6} page={page} onChange={setPage} />
        <Pagination count={6} page={page} onChange={setPage} size="large" />
      </div>
    )
  },
}

export const Links: Story = {
  render: () => <Pagination count={8} page={3} getHref={(page) => `?page=${page}`} />,
}
