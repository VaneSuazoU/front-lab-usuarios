import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Lab } from '../models';

@Injectable({
  providedIn: 'root'
})
export class LabService {
  private apiUrl = '/api/labs';
  private labsSubject = new BehaviorSubject<Lab[]>([]);
  public labs$ = this.labsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadLabs();
  }

  private loadLabs(): void {
    this.http.get<Lab[]>(this.apiUrl).pipe(
      catchError(err => {
        console.error('Error cargando laboratorios desde API:', err);
        return of([]);
      })
    ).subscribe(labs => this.labsSubject.next(labs));
  }

  getAll(): Observable<Lab[]> {
    return this.http.get<Lab[]>(this.apiUrl).pipe(
      tap(labs => this.labsSubject.next(labs)),
      catchError(err => {
        console.error('Error obteniendo laboratorios:', err);
        return throwError(() => err);
      })
    );
  }

  getById(id: number): Observable<Lab> {
    return this.http.get<Lab>(`${this.apiUrl}/${id}`).pipe(
      catchError(err => {
        console.error(`Error obteniendo laboratorio ${id}:`, err);
        return throwError(() => err);
      })
    );
  }

  create(lab: Omit<Lab, 'id'>): Observable<Lab> {
    return this.http.post<Lab>(this.apiUrl, lab).pipe(
      tap(() => this.loadLabs()),
      catchError(err => {
        console.error('Error creando laboratorio:', err);
        return throwError(() => err);
      })
    );
  }

  update(id: number, lab: Partial<Lab>): Observable<Lab> {
    return this.http.put<Lab>(`${this.apiUrl}/${id}`, lab).pipe(
      tap(() => this.loadLabs()),
      catchError(err => {
        console.error(`Error actualizando laboratorio ${id}:`, err);
        return throwError(() => err);
      })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.loadLabs()),
      catchError(err => {
        console.error(`Error eliminando laboratorio ${id}:`, err);
        return throwError(() => err);
      })
    );
  }
}
