import { Component, output, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icon } from '../../../shared/icon/icon';
import { NAV_ITEMS } from '../nav-items';

@Component({
  selector: 'app-sidebar',
  imports: [Icon, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  /** Emits when a link is followed, so the mobile drawer can close. */
  readonly navigated = output<void>();

  protected readonly items = NAV_ITEMS;
  private readonly collapsed = signal<ReadonlySet<string>>(new Set());

  protected isExpanded(label: string): boolean {
    return !this.collapsed().has(label);
  }

  protected toggle(label: string): void {
    this.collapsed.update((current) => {
      const next = new Set(current);
      if (!next.delete(label)) {
        next.add(label);
      }
      return next;
    });
  }
}
