import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { toErrorMessage } from '../../core/http/error-message';
import { TodoApi } from '../todos/data/todo-api';
import { Todo } from '../todos/data/todo.model';

const OPEN_PREVIEW_COUNT = 5;

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly api = inject(TodoApi);
  private readonly destroyRef = inject(DestroyRef);

  private readonly todos = signal<readonly Todo[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  private readonly open = computed(() => this.todos().filter((todo) => !todo.isCompleted));
  protected readonly nextUp = computed(() => this.open().slice(0, OPEN_PREVIEW_COUNT));
  protected readonly stats = computed(() => {
    const total = this.todos().length;
    const open = this.open().length;
    return { total, open, completed: total - open };
  });
  protected readonly percentDone = computed(() => {
    const { total, completed } = this.stats();
    return total ? Math.round((completed / total) * 100) : 0;
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api
      .getAll()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (todos) => this.todos.set(todos),
        error: (error) => this.error.set(toErrorMessage(error, 'load your dashboard')),
      });
  }
}
