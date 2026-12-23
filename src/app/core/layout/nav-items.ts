import { IconName } from '../../shared/icon/icon';

export interface NavLink {
  label: string;
  route: string;
}

/** A top-level menu entry: either a link, or a group holding one level of links. */
export type NavItem =
  | (NavLink & { icon: IconName; children?: never })
  | { label: string; icon: IconName; children: readonly NavLink[] };

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
  { label: 'Tasks', icon: 'tasks', children: [{ label: 'Todo list', route: '/todos' }] },
];
