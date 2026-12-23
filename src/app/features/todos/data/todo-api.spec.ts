import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TodoApi } from './todo-api';
import { Todo } from './todo.model';

describe('TodoApi', () => {
  const open: Todo = {
    id: 4,
    title: 'Ship it',
    isCompleted: false,
    createdAtUtc: '2026-01-01T09:00:00Z',
  };
  let api: TodoApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(TodoApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates an open todo with a single request that has no id', () => {
    let result: Todo | undefined;
    api.create({ title: 'Ship it', isCompleted: false }).subscribe((todo) => (result = todo));

    const request = http.expectOne({ method: 'POST', url: '/api/to-do' });
    expect(request.request.body).toEqual({ title: 'Ship it' });
    request.flush(open);
    expect(result).toEqual(open);
  });

  it('completes a new todo with a follow-up update', () => {
    let result: Todo | undefined;
    api.create({ title: 'Ship it', isCompleted: true }).subscribe((todo) => (result = todo));

    http.expectOne({ method: 'POST', url: '/api/to-do' }).flush(open);
    const update = http.expectOne({ method: 'PUT', url: '/api/to-do/4' });
    expect(update.request.body).toEqual({ title: 'Ship it', isCompleted: true });
    update.flush({ ...open, isCompleted: true });
    expect(result?.isCompleted).toBe(true);
  });

  it('still returns the created todo when only the follow-up update fails', () => {
    let result: Todo | undefined;
    api.create({ title: 'Ship it', isCompleted: true }).subscribe((todo) => (result = todo));

    http.expectOne({ method: 'POST', url: '/api/to-do' }).flush(open);
    http
      .expectOne({ method: 'PUT', url: '/api/to-do/4' })
      .flush(null, { status: 500, statusText: 'Server Error' });
    expect(result).toEqual(open);
  });
});
