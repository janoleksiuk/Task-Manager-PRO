import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Task, TaskPriority, TasksService } from '../../services/tasks.service';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList implements OnInit {
  tasks: Task[] = [];
  statusFilter: 'all' | 'done' | 'undone' = 'all';
  priorityFilter: TaskPriority | 'all' = 'all';
  searchTerm = '';
  sortBy: 'priority' | 'createdAt' = 'createdAt';
  private destroyRef = inject(DestroyRef);

  constructor(
    private tasksService: TasksService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTasks();

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event) => {
        if (event.urlAfterRedirects.startsWith('/tasks')) {
          this.loadTasks();
        }
      });
  }

  get filteredTasks(): Task[] {
    let results = [...this.tasks];

    if (this.statusFilter === 'done') {
      results = results.filter((task) => task.done);
    } else if (this.statusFilter === 'undone') {
      results = results.filter((task) => !task.done);
    }

    if (this.priorityFilter !== 'all') {
      results = results.filter((task) => task.priority === this.priorityFilter);
    }

    if (this.searchTerm.trim()) {
      const query = this.searchTerm.trim().toLowerCase();
      results = results.filter((task) => task.title.toLowerCase().includes(query));
    }

    if (this.sortBy === 'priority') {
      const priorityOrder: Record<TaskPriority, number> = {
        high: 0,
        medium: 1,
        low: 2
      };
      results.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else if (this.sortBy === 'createdAt') {
      results.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    }

    return results;
  }

  onDelete(task: Task): void {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    this.tasksService.deleteTask(task.id).subscribe({
      next: () => {
        this.tasks = this.tasks.filter((item) => item.id !== task.id);
      },
      error: (err) => {
        console.error('delete task error:', err);
        alert('Failed to delete task.');
      }
    });
  }

  descriptionSnippet(task: Task): string {
    if (!task.descriptionHtml) {
      return '';
    }
    const plainText = task.descriptionHtml
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
    if (!plainText) {
      return '';
    }
    return plainText.length > 80 ? `${plainText.slice(0, 80)}...` : plainText;
  }

  priorityLabel(priority: TaskPriority): string {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  }

  private loadTasks(): void {
    this.tasksService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
      },
      error: (err) => {
        console.error('tasks error:', err);
        alert('Failed to load tasks.');
      }
    });
  }
}
