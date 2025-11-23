import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { User } from '../models';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  constructor(private http: HttpClient, private userService: UserService) {
    const storedUser = localStorage.getItem('currentUser');
    this.currentUserSubject = new BehaviorSubject<User | null>(
      storedUser ? JSON.parse(storedUser) : null
    );
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  login(username: string, password: string): Observable<boolean> {
    const normUser = (username || '').trim().toLowerCase();
    const normPass = (password || '').trim();

    return this.userService.getAll().pipe(
      map(users => this.handleLoginMatch(users, normUser, normPass)),
      catchError(error => {
        console.error('Login error cargando usuarios desde API:', error);
        return of(false);
      })
    );
  }

  private handleLoginMatch(users: User[], normUser: string, normPass: string): boolean {
    console.log('DEBUG login users:', users);
    const found = users.find(u => u.username.toLowerCase() === normUser && u.password === normPass);
    if (!found) return false;
    const userToStore = { ...found } as any;
    delete userToStore.password;
    localStorage.setItem('currentUser', JSON.stringify(userToStore));
    this.currentUserSubject.next(userToStore);
    return true;
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return this.currentUserValue !== null;
  }

  isAdmin(): boolean {
    const user = this.currentUserValue;
    return user !== null && user.role === 'ADMIN';
  }

  hasRole(role: 'ADMIN' | 'TECH' | 'VIEWER'): boolean {
    const user = this.currentUserValue;
    return user !== null && user.role === role;
  }

  register(user: Omit<User, 'id'>): Observable<boolean> {
    return this.userService.getAll().pipe(
      map(users => {
        const exists = users.some(u => u.username === user.username);
        if (exists) {
          return false;
        }
        this.userService.create(user).subscribe();
        return true;
      }),
      catchError(err => {
        console.error('Error en registro:', err);
        return of(false);
      })
    );
  }

  recoverPassword(username: string): Observable<boolean> {
    return new Observable(observer => {
      // Simulación - en producción implementar endpoint real en backend
      console.log('Password recovery requested for:', username);
      
      // Simular envío de email de recuperación
      setTimeout(() => {
        observer.next(true);
        observer.complete();
      }, 1000);
    });
  }
}
