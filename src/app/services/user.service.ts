import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { User } from '../models';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = '/api/users';
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.http.get<User[]>(this.apiUrl).pipe(
      catchError(err => {
        console.error('Error cargando usuarios desde API:', err);
        return of([]);
      })
    ).subscribe(users => this.usersSubject.next(users));
  }

  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl).pipe(
      tap(users => this.usersSubject.next(users)),
      catchError(err => {
        console.error('Error obteniendo usuarios:', err);
        return throwError(() => err);
      })
    );
  }

  getById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${id}`).pipe(
      catchError(err => {
        console.error(`Error obteniendo usuario ${id}:`, err);
        return throwError(() => err);
      })
    );
  }

  create(user: Omit<User, 'id'>): Observable<User> {
    return this.http.post<User>(this.apiUrl, user).pipe(
      tap(() => this.loadUsers()),
      catchError(err => {
        console.error('Error creando usuario:', err);
        return throwError(() => err);
      })
    );
  }

  update(id: number, user: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${id}`, user).pipe(
      tap(() => this.loadUsers()),
      catchError(err => {
        console.error(`Error actualizando usuario ${id}:`, err);
        return throwError(() => err);
      })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.loadUsers()),
      catchError(err => {
        console.error(`Error eliminando usuario ${id}:`, err);
        return throwError(() => err);
      })
    );
  }
}
