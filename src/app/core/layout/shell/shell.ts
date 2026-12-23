import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Icon } from '../../../shared/icon/icon';
import { AuthService } from '../../auth/auth.service';
import { Sidebar } from '../sidebar/sidebar';

/** Frame around every signed-in page: side menu, top bar and routed content. */
@Component({
  selector: 'app-shell',
  imports: [Icon, RouterOutlet, Sidebar],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
  host: { '(document:keydown.escape)': 'closeMenu()' },
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly username = this.auth.username;
  /** Only affects small screens, where the menu is a drawer. */
  protected readonly menuOpen = signal(false);

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected signOut(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
