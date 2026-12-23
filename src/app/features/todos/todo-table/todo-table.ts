import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Icon } from '../../../shared/icon/icon';
import { Todo } from '../data/todo.model';

@Component({
  selector: 'app-todo-table',
  imports: [DatePipe, Icon],
  templateUrl: './todo-table.html',
  styleUrl: './todo-table.css',
})
export class TodoTable {
  readonly todos = input.required<readonly Todo[]>();
  /** The todo open in the form. Its row is locked so the two cannot disagree. */
  readonly editingId = input<number | null>(null);
  /** Locks every row while a change is being saved. */
  readonly busy = input(false);

  readonly edit = output<Todo>();
  readonly remove = output<Todo>();
}
