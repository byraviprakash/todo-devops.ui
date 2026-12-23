/** Replaces environment.ts in production builds (see fileReplacements in angular.json). */
export const environment = {
  /** Same origin: the web server forwards /api to the ToDo API. */
  apiBaseUrl: '/api',

  /** Placeholder sign-in; see environment.ts. */
  defaultLogin: { username: 'admin', password: 'admin' },
};
