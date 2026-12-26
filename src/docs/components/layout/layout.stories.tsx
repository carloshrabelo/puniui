import { CalendarBlankIcon, GearSixIcon, MapPinIcon, UsersThreeIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Content, Footer, Header, Layout, Sider } from '../../../components/ui/layout'
import { SideNav } from '../../../components/ui/side-nav'

const items = [
  { href: '#agenda', label: 'Agenda', icon: CalendarBlankIcon, active: true },
  { href: '#venues', label: 'Venues', icon: MapPinIcon },
  { href: '#community', label: 'Community', icon: UsersThreeIcon },
  { href: '#settings', label: 'Settings', icon: GearSixIcon },
]

const Title = () => <span className="font-display text-xl font-bold">Lisbon Dance</span>

const Page = () => (
  <div className="flex flex-col gap-3">
    <h2 className="m-0 text-xl font-semibold">This week</h2>
    {['Salsa night', 'Bachata workshop', 'Kizomba social'].map((event) => (
      <div key={event} className="rounded-2xl border-2 border-b-4 border-border bg-card p-4 text-sm font-bold">
        {event}
      </div>
    ))}
  </div>
)

const meta = {
  title: 'Components/Layout/Layout',
  component: Layout,
  subcomponents: { Header, Sider, Content, Footer },
  tags: ['beta'],
} satisfies Meta<typeof Layout>

export default meta
type Story = StoryObj<typeof meta>

const frame = 'h-96 overflow-hidden rounded-2xl border-2 border-border'

export const Basic: Story = {
  render: () => (
    <Layout className={frame}>
      <Header>
        <Title />
      </Header>
      <Content className="overflow-y-auto">
        <Page />
      </Content>
      <Footer>Lisbon Dance · Made with PuniUI</Footer>
    </Layout>
  ),
}

export const WithSider: Story = {
  name: 'With a Sider',
  render: () => (
    <Layout className={frame}>
      <Sider label="Main" collapsible>
        <SideNav label="Main" items={items} />
      </Sider>
      <Layout>
        <Header>
          <Title />
        </Header>
        <Content className="overflow-y-auto">
          <Page />
        </Content>
      </Layout>
    </Layout>
  ),
}

export const HeaderOnTop: Story = {
  name: 'Header on top',
  render: () => (
    <Layout className={frame}>
      <Header>
        <Title />
      </Header>
      <Layout>
        <Sider label="Main" collapsible defaultCollapsed>
          <SideNav label="Main" items={items} />
        </Sider>
        <Content className="overflow-y-auto">
          <Page />
        </Content>
      </Layout>
    </Layout>
  ),
}

export const Responsive: Story = {
  render: () => (
    <Layout className={frame}>
      <Sider label="Main" breakpoint="lg" collapsible>
        <SideNav label="Main" items={items} />
      </Sider>
      <Content className="overflow-y-auto">
        <p className="m-0 text-sm text-muted-foreground">Make the window narrower than 1024px: the Sider collapses to its icons.</p>
      </Content>
    </Layout>
  ),
}
