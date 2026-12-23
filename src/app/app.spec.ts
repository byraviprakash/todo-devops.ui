import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App navigation', () => {
  let router: Router;
  let page: HTMLElement;
  let settle: () => Promise<unknown>;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
      ],
    });
    const fixture = TestBed.createComponent(App);
    router = TestBed.inject(Router);
    page = fixture.nativeElement;
    settle = () => fixture.whenStable();
  });

  async function signIn(username: string, password: string) {
    for (const [id, value] of Object.entries({ username, password })) {
      const input = page.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    page.querySelector('form')!.dispatchEvent(new Event('submit'));
    await vi.waitFor(async () => {
      await settle();
      expect(page.querySelector('app-shell, .alert-error')).not.toBeNull();
    });
  }

  it('lands on the dashboard after signing in with the default login', async () => {
    await router.navigateByUrl('/');
    await settle();
    expect(router.url).toBe('/login');

    await signIn('admin', 'admin');

    await vi.waitFor(() => expect(router.url).toBe('/dashboard'));
    TestBed.inject(HttpTestingController).expectOne('/api/to-do').flush([]);
    await settle();
    expect(page.querySelector('h1')?.textContent).toBe('Dashboard');
  });

  it('rejects wrong credentials and stays on the login page', async () => {
    await router.navigateByUrl('/login');
    await settle();

    await signIn('admin', 'wrong');

    expect(router.url).toBe('/login');
    expect(page.querySelector('[role=alert]')?.textContent).toContain('incorrect');
  });

  it('returns to the requested page after signing in', async () => {
    await router.navigateByUrl('/todos');
    await settle();
    expect(router.url).toBe('/login?returnUrl=%2Ftodos');

    await signIn('admin', 'admin');

    await vi.waitFor(() => expect(router.url).toBe('/todos'));
  });

  it('collapses the menu group and signs out', async () => {
    await router.navigateByUrl('/login');
    await settle();
    await signIn('admin', 'admin');

    const group = page.querySelector<HTMLButtonElement>('app-sidebar button')!;
    const submenu = page.querySelector<HTMLElement>('.submenu')!;
    expect(submenu.hidden).toBe(false);
    group.click();
    await settle();
    expect(submenu.hidden).toBe(true);

    page.querySelector<HTMLButtonElement>('app-shell header .btn')!.click();
    await vi.waitFor(() => expect(router.url).toBe('/login'));
    await router.navigateByUrl('/dashboard');
    expect(router.url).toContain('/login');
  });
});
