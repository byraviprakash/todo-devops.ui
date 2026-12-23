import { HttpErrorResponse } from '@angular/common/http';

/** Turns a failed request into a sentence that can be shown to the user. */
export function toErrorMessage(error: unknown, action: string): string {
  const status = error instanceof HttpErrorResponse ? error.status : undefined;

  switch (status) {
    case 0:
      return `Could not ${action}. Check your connection and try again.`;
    case 400:
      return `Could not ${action}. Check the values you entered.`;
    case 404:
      return `Could not ${action}. The todo no longer exists.`;
    default:
      return `Could not ${action}. The server did not respond as expected, so try again shortly.`;
  }
}
