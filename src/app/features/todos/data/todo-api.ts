import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Todo, TodoDraft } from './todo.model';

/** Client for the `/api/to-do` endpoints. */
@Injectable({ providedIn: 'root' })
export class TodoApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiBaseUrl}/to-do`;

  getAll(): Observable<Todo[]> {
    return this.http.get<Todo[]>(this.url);
  }

  /**
   * The API always creates todos as open, so a completed draft needs a follow-up update. If only
   * that update fails, the open todo is returned: it exists, and retrying would duplicate it.
   */
  create(draft: TodoDraft): Observable<Todo> {
    return this.http
      .post<Todo>(this.url, { title: draft.title })
      .pipe(
        switchMap((created) =>
          draft.isCompleted
            ? this.update(created.id, draft).pipe(catchError(() => of(created)))
            : of(created),
        ),
      );
  }

  update(id: number, { title, isCompleted }: TodoDraft): Observable<Todo> {
    return this.http.put<Todo>(`${this.url}/${id}`, { title, isCompleted });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
