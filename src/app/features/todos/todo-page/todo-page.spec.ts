import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Todo } from '../data/todo.model';
import { TodoPage } from './todo-page';

describe('TodoPage', () => {
  const todos: Todo[] = [
    { id: 1, title: 'Done', isCompleted: true, createdAtUtc: '2026-01-01T09:00:00Z' },
    { id: 2, title: 'Pending', isCompleted: false, createdAtUtc: '2026-01-01T10:00:00Z' },
  ];
  let fixture: ComponentFixture<TodoPage>;
  let page: HTMLElement;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(TodoPage);
    page = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const titles = () => [...page.querySelectorAll('td.title')].map((cell) => cell.textContent);
  const button = (label: string) =>
    page.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;

  async function loadTodos() {
    http.expectOne('/api/to-do').flush(todos);
    await fixture.whenStable();
  }

  async function submit(title: string) {
    const input = page.querySelector<HTMLInputElement>('#title')!;
    input.value = title;
    input.dispatchEvent(new Event('input'));
    page.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  it('adds a trimmed todo and clears the form', async () => {
    await loadTodos();
    await submit('  New  ');

    const request = http.expectOne({ method: 'POST', url: '/api/to-do' });
    expect(request.request.body).toEqual({ title: 'New' });
    request.flush({ ...todos[1], id: 3, title: 'New' });
    await fixture.whenStable();

    expect(titles()).toEqual(['Done', 'Pending', 'New']);
    expect(page.querySelector<HTMLInputElement>('#title')!.value).toBe('');
  });

  it('does not call the API for a blank or overlong title', async () => {
    await loadTodos();
    await submit('   ');
    expect(page.querySelector('.field-error')?.textContent).toContain('Enter a title');
    await submit('x'.repeat(201));
    expect(page.querySelector('.field-error')?.textContent).toContain('200 characters');
  });

  it('edits a todo and keeps the input when saving fails', async () => {
    await loadTodos();
    button('Edit Pending').click();
    await fixture.whenStable();
    await submit('Renamed');

    http
      .expectOne({ method: 'PUT', url: '/api/to-do/2' })
      .flush(null, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    expect(page.querySelector('.notice')?.textContent).toContain('Could not save');
    expect(page.querySelector<HTMLInputElement>('#title')!.value).toBe('Renamed');

    await submit('Renamed');
    http.expectOne({ method: 'PUT', url: '/api/to-do/2' }).flush({ ...todos[1], title: 'Renamed' });
    await fixture.whenStable();
    expect(titles()).toEqual(['Done', 'Renamed']);
  });

  it('deletes only after confirmation', async () => {
    await loadTodos();
    const dialog = page.querySelector('dialog')!;
    dialog.showModal = vi.fn();
    dialog.close = vi.fn();

    button('Delete Done').click();
    await fixture.whenStable();
    expect(dialog.showModal).toHaveBeenCalled();
    http.expectNone({ method: 'DELETE' });

    dialog.querySelector<HTMLButtonElement>('.btn-danger')!.click();
    http.expectOne({ method: 'DELETE', url: '/api/to-do/1' }).flush(null);
    await fixture.whenStable();
    expect(titles()).toEqual(['Pending']);
  });

  it('filters by status', async () => {
    await loadTodos();
    page.querySelectorAll<HTMLButtonElement>('.filters button')[1].click();
    await fixture.whenStable();
    expect(titles()).toEqual(['Pending']);
  });

  it('offers a retry when loading fails', async () => {
    http.expectOne('/api/to-do').error(new ProgressEvent('error'));
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('.load-error button')!.click();
    await loadTodos();
    expect(titles()).toEqual(['Done', 'Pending']);
  });
});
