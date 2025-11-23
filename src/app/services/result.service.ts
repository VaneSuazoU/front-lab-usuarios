import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { Result } from '../models';
import { UserService } from './user.service';
import { LabService } from './lab.service';

@Injectable({
  providedIn: 'root'
})
export class ResultService {
  private resultsSubject = new BehaviorSubject<Result[]>([]);
  public results$ = this.resultsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private userService: UserService,
    private labService: LabService
  ) {
    this.loadResults();
  }

  private loadResults(): void {
    const storedResults = localStorage.getItem('resultsData');
    if (storedResults) {
      this.resultsSubject.next(JSON.parse(storedResults));
    }

    this.http.get<Result[]>('/assets/results.json').subscribe({
      next: (results) => {
        if (!storedResults) {
          localStorage.setItem('resultsData', JSON.stringify(results));
          this.resultsSubject.next(results);
        }
      },
      error: (error) => {
        console.error('Error loading results:', error);
      }
    });
  }

  getAll(): Observable<Result[]> {
    return combineLatest([
      this.results$,
      this.userService.users$,
      this.labService.labs$
    ]).pipe(
      map(([results, users, labs]) => {
        return results.map(result => ({
          ...result,
          userName: users.find(u => u.id === result.userId)?.username,
          labName: labs.find(l => l.id === result.labId)?.name
        }));
      })
    );
  }

  getById(id: number): Observable<Result | undefined> {
    return this.getAll().pipe(
      map(results => results.find(r => r.id === id))
    );
  }

  getByUserId(userId: number): Observable<Result[]> {
    return this.getAll().pipe(
      map(results => results.filter(r => r.userId === userId))
    );
  }

  getByLabId(labId: number): Observable<Result[]> {
    return this.getAll().pipe(
      map(results => results.filter(r => r.labId === labId))
    );
  }

  getByStatus(status: 'pendiente' | 'completado' | 'revisado'): Observable<Result[]> {
    return this.getAll().pipe(
      map(results => results.filter(r => r.status === status))
    );
  }

  create(result: Omit<Result, 'id'>): Observable<Result> {
    return new Observable(observer => {
      const results = this.resultsSubject.value;
      const newResult: Result = {
        ...result,
        id: results.length > 0 ? Math.max(...results.map(r => r.id)) + 1 : 1
      };

      const updatedResults = [...results, newResult];
      this.resultsSubject.next(updatedResults);
      localStorage.setItem('resultsData', JSON.stringify(updatedResults));
      
      observer.next(newResult);
      observer.complete();
    });
  }

  update(id: number, result: Partial<Result>): Observable<Result | null> {
    return new Observable(observer => {
      const results = this.resultsSubject.value;
      const index = results.findIndex(r => r.id === id);
      
      if (index !== -1) {
        const updatedResult = { ...results[index], ...result, id };
        const updatedResults = [...results];
        updatedResults[index] = updatedResult;
        
        this.resultsSubject.next(updatedResults);
        localStorage.setItem('resultsData', JSON.stringify(updatedResults));
        
        observer.next(updatedResult);
      } else {
        observer.next(null);
      }
      observer.complete();
    });
  }

  delete(id: number): Observable<boolean> {
    return new Observable(observer => {
      const results = this.resultsSubject.value;
      const filteredResults = results.filter(r => r.id !== id);
      
      if (filteredResults.length !== results.length) {
        this.resultsSubject.next(filteredResults);
        localStorage.setItem('resultsData', JSON.stringify(filteredResults));
        observer.next(true);
      } else {
        observer.next(false);
      }
      observer.complete();
    });
  }

  updateStatus(id: number, status: 'pendiente' | 'completado' | 'revisado'): Observable<Result | null> {
    return this.update(id, { status });
  }
}
