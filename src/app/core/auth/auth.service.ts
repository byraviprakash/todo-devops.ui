import { Injectable, computed, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Credentials, Session } from './auth.models';

const STORAGE_KEY = 'todo-devops.session';

/**
 * Owns the signed-in session. The credential check is a client-side placeholder: once the API
 * has a login endpoint, only `login` needs to change, which is why it returns an Observable.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly session = signal<Session | null>(readStoredSession());

  readonly username = computed(() => this.session()?.username ?? '');
  readonly isAuthenticated = computed(() => this.session() !== null);

  /** Emits whether the credentials were accepted. */
  login({ username, password }: Credentials): Observable<boolean> {
    const expected = environment.defaultLogin;
    const accepted = username.trim() === expected.username && password === expected.password;

    if (accepted) {
      const session: Session = { username: expected.username };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      this.session.set(session);
    }

    return of(accepted);
  }

  logout(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
  }
}

function readStoredSession(): Session | null {
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    return typeof stored?.username === 'string' ? { username: stored.username } : null;
  } catch {
    return null;
  }
}
