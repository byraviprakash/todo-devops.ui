export interface Todo {
  /** Assigned by the API. */
  readonly id: number;
  readonly title: string;
  readonly isCompleted: boolean;
  /** ISO 8601 timestamp assigned by the API. */
  readonly createdAtUtc: string;
}

/** The fields a user can edit. */
export type TodoDraft = Pick<Todo, 'title' | 'isCompleted'>;

/** Matches the limit enforced by the API. */
export const TITLE_MAX_LENGTH = 200;
