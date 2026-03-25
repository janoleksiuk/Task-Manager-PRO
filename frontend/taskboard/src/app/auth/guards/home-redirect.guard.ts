import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class HomeRedirectGuard implements CanActivate {
  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  canActivate(): UrlTree {
    return this.auth.isLoggedIn()
      ? this.router.parseUrl('/tasks')
      : this.router.parseUrl('/login');
  }
}
