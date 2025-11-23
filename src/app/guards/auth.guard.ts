import { inject } from '@angular/core';
import { Router, CanActivateFn, CanMatchFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

function isLoggedIn(authService: AuthService): boolean {
  // Doble verificación: BehaviorSubject + localStorage
  if (authService.isAuthenticated()) return true;
  const stored = localStorage.getItem('currentUser');
  return !!stored;
}

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (isLoggedIn(authService)) return true;

  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};

export const authMatchGuard: CanMatchFn = (route, segments) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if (isLoggedIn(authService)) return true;
  router.navigate(['/login']);
  return false;
};
