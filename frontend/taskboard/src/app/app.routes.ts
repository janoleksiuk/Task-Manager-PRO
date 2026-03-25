import { Routes } from '@angular/router';
import { Login } from './auth/pages/login/login';
import { AuthGuard } from './auth/guards/auth.guard';
import { HomeRedirectGuard } from './auth/guards/home-redirect.guard';
import { TaskList } from './tasks/pages/task-list/task-list';
import { TaskForm } from './tasks/pages/task-form/task-form';
export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'tasks', component: TaskList, canActivate: [AuthGuard] },
  { path: 'tasks/new', component: TaskForm, canActivate: [AuthGuard] },
  { path: 'tasks/:id', component: TaskForm, canActivate: [AuthGuard] },
  { path: '', component: Login, canActivate: [HomeRedirectGuard], pathMatch: 'full' },
  { path: '**', component: Login, canActivate: [HomeRedirectGuard] }
];
