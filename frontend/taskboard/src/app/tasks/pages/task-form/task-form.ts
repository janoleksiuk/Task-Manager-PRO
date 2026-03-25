import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { QuillModule } from 'ngx-quill';
import { Task, TaskCreate, TaskPriority, TaskUpdate, TasksService } from '../../services/tasks.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, QuillModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm {
  private fb = inject(FormBuilder);
  private tasksService = inject(TasksService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEditMode = false;
  taskId: number | null = null;
  quillModules = {
    toolbar: [
      ['bold', 'italic', 'underline'],
      [{ header: [1, 2, 3, false] }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link']
    ]
  };

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    priority: ['medium', Validators.required],
    done: [false],
    descriptionHtml: [''],
    tags: ['']
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const parsedId = Number(idParam);
      if (!Number.isNaN(parsedId)) {
        this.isEditMode = true;
        this.taskId = parsedId;
        this.loadTask(parsedId);
      }
    }
  }

  submit(): void {
    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    const payload: TaskCreate = {
      title: value.title ?? '',
      priority: (value.priority ?? 'medium') as TaskPriority,
      done: value.done ?? false,
      descriptionHtml: value.descriptionHtml ?? '',
      tags: this.parseTags(value.tags ?? '')
    };

    if (this.isEditMode && this.taskId !== null) {
      const updatePayload: TaskUpdate = payload;
      this.tasksService.updateTask(this.taskId, updatePayload).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: (err) => {
          console.error('update task error:', err);
          alert('Failed to update task.');
        }
      });
      return;
    }

    const createPayload: TaskCreate = payload;
    this.tasksService.createTask(createPayload).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err) => {
        console.error('create task error:', err);
        alert('Failed to create task.');
      }
    });
  }

  private loadTask(taskId: number): void {
    this.tasksService.getTaskById(taskId).subscribe({
      next: (task) => this.patchForm(task),
      error: (err) => {
        console.error('load task error:', err);
        alert('Failed to load task.');
      }
    });
  }

  private patchForm(task: Task): void {
    this.form.patchValue({
      title: task.title,
      priority: task.priority,
      done: task.done,
      descriptionHtml: task.descriptionHtml,
      tags: (task.tags ?? []).join(', ')
    });
  }

  private parseTags(raw: string): string[] {
    return raw
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
  }
}
