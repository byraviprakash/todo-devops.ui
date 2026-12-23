import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const create = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(AuthService);
  };

  beforeEach(() => sessionStorage.clear());

  it('restores the session after a reload and forgets it after logout', () => {
    create().login({ username: 'admin', password: 'admin' }).subscribe();

    const reloaded = create();
    expect(reloaded.isAuthenticated()).toBe(true);
    expect(reloaded.username()).toBe('admin');

    reloaded.logout();
    expect(create().isAuthenticated()).toBe(false);
  });

  it('never stores the password', () => {
    create().login({ username: 'admin', password: 'admin' }).subscribe();
    expect(sessionStorage.getItem('todo-devops.session')).toBe('{"username":"admin"}');
  });

  it('ignores a corrupt stored session', () => {
    sessionStorage.setItem('todo-devops.session', '{broken');
    expect(create().isAuthenticated()).toBe(false);
  });
});
