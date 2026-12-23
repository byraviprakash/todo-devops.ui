export const environment = {
  /** Same-origin prefix for the ToDo API. `ng serve` forwards it using proxy.conf.json. */
  apiBaseUrl: 'http://localhost:5246/api',

  /**
   * Placeholder sign-in, checked in the browser because the API has no login endpoint yet.
   * These values ship in the public bundle, so this does not protect any data.
   */
  defaultLogin: { username: 'admin', password: 'admin' },
};
