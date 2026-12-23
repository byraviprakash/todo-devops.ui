import { DatePipe } from '@angular/common';
import { Component, ElementRef, effect, inject, input, output, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TITLE_MAX_LENGTH, Todo, TodoDraft } from '../data/todo.model';

/** Adds a todo, or edits the one passed in. */
@Component({
  selector: 'app-todo-form',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './todo-form.html',
  styleUrl: './todo-form.css',
})
export class TodoForm {
  readonly todo = input<Todo | null>(null);
  readonly saving = input(false);
  readonly saved = output<TodoDraft>();
  readonly cancelled = output<void>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: [
      '',
      [Validators.required, Validators.pattern(/\S/), Validators.maxLength(TITLE_MAX_LENGTH)],
    ],
    isCompleted: false,
  });

  private readonly titleInput = viewChild.required<ElementRef<HTMLInputElement>>('titleInput');

  constructor() {
    effect(() => {
      const todo = this.todo();
      this.reset(todo);
      if (todo) {
        this.titleInput().nativeElement.focus();
      }
    });
  }

  /** Clears the form, or refills it from the given todo. */
  reset(todo: Todo | null = null): void {
    this.form.reset({ title: todo?.title ?? '', isCompleted: todo?.isCompleted ?? false });
  }

  protected titleError(): string {
    const title = this.form.controls.title;
    if (title.valid || !title.touched) {
      return '';
    }
    return title.hasError('maxlength')
      ? `Use ${TITLE_MAX_LENGTH} characters or fewer.`
      : 'Enter a title.';
  }

  protected submit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.titleInput().nativeElement.focus();
      return;
    }
    const { title, isCompleted } = this.form.getRawValue();
    this.saved.emit({ title: title.trim(), isCompleted });
  }
}
