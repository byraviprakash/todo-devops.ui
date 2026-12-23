import { Component, DestroyRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, finalize } from 'rxjs';
import { toErrorMessage } from '../../../core/http/error-message';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { TodoApi } from '../data/todo-api';
import { Todo, TodoDraft } from '../data/todo.model';
import { TodoForm } from '../todo-form/todo-form';
import { TodoTable } from '../todo-table/todo-table';

type StatusFilter = 'all' | 'open' | 'completed';

interface Notice {
  kind: 'success' | 'error';
  text: string;
}

@Component({
  selector: 'app-todo-page',
  imports: [ConfirmDialog, TodoForm, TodoTable],
  templateUrl: './todo-page.html',
  styleUrl: './todo-page.css',
})
export class TodoPage {
  private readonly api = inject(TodoApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly form = viewChild.required(TodoForm);

  protected readonly filters: readonly { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'open', label: 'Open' },
    { value: 'completed', label: 'Completed' },
  ];

  protected readonly todos = signal<readonly Todo[]>([]);
  protected readonly filter = signal<StatusFilter>('all');
  protected readonly loading = signal(false);
  protected readonly loadError = signal('');
  protected readonly saving = signal(false);
  protected readonly notice = signal<Notice | null>(null);
  protected readonly editing = signal<Todo | null>(null);
  protected readonly pendingDelete = signal<Todo | null>(null);

  protected readonly visibleTodos = computed(() => {
    const filter = this.filter();
    return filter === 'all'
      ? this.todos()
      : this.todos().filter((todo) => todo.isCompleted === (filter === 'completed'));
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.api
      .getAll()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (todos) => this.todos.set(todos),
        error: (error) => this.loadError.set(toErrorMessage(error, 'load your todos')),
      });
  }

  protected save(draft: TodoDraft): void {
    const existing = this.editing();
    if (existing) {
      this.run(this.api.update(existing.id, draft), 'save the todo', (updated) => {
        this.todos.update((all) => all.map((todo) => (todo.id === updated.id ? updated : todo)));
        this.editing.set(null);
        this.notice.set({ kind: 'success', text: 'Todo updated.' });
      });
      return;
    }

    this.run(this.api.create(draft), 'add the todo', (created) => {
      this.todos.update((all) => [...all, created]);
      this.form().reset();
      this.notice.set(
        created.isCompleted === draft.isCompleted
          ? { kind: 'success', text: 'Todo added.' }
          : {
              kind: 'error',
              text: 'Todo added, but it could not be marked as completed. Edit it to try again.',
            },
      );
    });
  }

  protected startEdit(todo: Todo): void {
    this.notice.set(null);
    this.editing.set(todo);
  }

  protected delete(): void {
    const target = this.pendingDelete();
    if (!target) {
      return;
    }
    this.run(this.api.delete(target.id), 'delete the todo', () => {
      this.todos.update((all) => all.filter((todo) => todo.id !== target.id));
      this.notice.set({ kind: 'success', text: 'Todo deleted.' });
    });
  }

  /** Runs one change at a time and reports failures. A started change is never cancelled. */
  private run<T>(request: Observable<T>, action: string, onSuccess: (result: T) => void): void {
    this.saving.set(true);
    this.notice.set(null);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: onSuccess,
      error: (error) => this.notice.set({ kind: 'error', text: toErrorMessage(error, action) }),
    });
  }
}
