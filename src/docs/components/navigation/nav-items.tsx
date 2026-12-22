// Sample navigation items shared by the Bottom Navigation and Drawer stories.
import { ChatsTeardropIcon, CompassIcon, SmileyIcon, SneakerMoveIcon } from '@phosphor-icons/react'
import type { NavItem } from '../../../components/ui/nav-link'

export const duotone = (Icon: typeof SneakerMoveIcon) =>
  function DuotoneIcon({ className }: { className?: string }) {
    return <Icon weight="duotone" className={className} />
  }

export const navItems: NavItem[] = [
  { href: '#agenda', label: 'Agenda', icon: duotone(SneakerMoveIcon) },
  { href: '#map', label: 'Map', icon: duotone(CompassIcon) },
  { href: '#community', label: 'Community', icon: duotone(ChatsTeardropIcon) },
  { href: '#about', label: 'About', icon: duotone(SmileyIcon) },
]
