import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_SETTINGS, AppSettings } from '../../app.settings';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  title: string;
  descriptionHtml: string;
  done: boolean;
  priority: TaskPriority;
  createdAt?: string;
  updatedAt?: string;
  tags?: string[];
}

export interface TaskCreate {
  title: string;
  descriptionHtml: string;
  done: boolean;
  priority: TaskPriority;
  tags?: string[];
}

export interface TaskUpdate {
  title?: string;
  descriptionHtml?: string;
  done?: boolean;
  priority?: TaskPriority;
  tags?: string[];
}

export interface TaskQueryParams {
  status?: 'all' | 'done' | 'undone';
  priority?: TaskPriority;
  q?: string;
  sort?: 'priority' | 'createdAt';
}

@Injectable({ providedIn: 'root' })
export class TasksService {
  constructor(
    private http: HttpClient,
    @Inject(APP_SETTINGS) private settings: AppSettings
  ) {}

  getTasks(params?: TaskQueryParams): Observable<Task[]> {
    const url = `${this.settings.apiBaseUrl}/tasks`;
    return this.http.get<Task[]>(url, {
      params: this.buildParams(params)
    });
  }

  getTaskById(id: number): Observable<Task> {
    const url = `${this.settings.apiBaseUrl}/tasks/${id}`;
    return this.http.get<Task>(url);
  }

  createTask(data: TaskCreate): Observable<Task> {
    const url = `${this.settings.apiBaseUrl}/tasks`;
    return this.http.post<Task>(url, data);
  }

  updateTask(id: number, data: TaskUpdate): Observable<Task> {
    const url = `${this.settings.apiBaseUrl}/tasks/${id}`;
    return this.http.put<Task>(url, data);
  }

  deleteTask(id: number): Observable<{ deleted: boolean }> {
    const url = `${this.settings.apiBaseUrl}/tasks/${id}`;
    return this.http.delete<{ deleted: boolean }>(url);
  }

  private buildParams(params?: TaskQueryParams): HttpParams | undefined {
    if (!params) {
      return undefined;
    }

    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });

    return httpParams;
  }
}
