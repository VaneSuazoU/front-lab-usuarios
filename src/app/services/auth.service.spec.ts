import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { UserService } from './user.service';
import { of, throwError } from 'rxjs';
import { User } from '../models/user.model';
import { provideHttpClient } from '@angular/common/http';

describe('AuthService', () => {
  let service: AuthService;
  let userServiceSpy: jasmine.SpyObj<UserService>;

  beforeEach(() => {
    const spy = jasmine.createSpyObj('UserService', ['getAll', 'create']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: UserService, useValue: spy }
      ]
    });
    service = TestBed.inject(AuthService);
    userServiceSpy = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;
    
    // Limpiar localStorage antes de cada test
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should login successfully with correct credentials', (done) => {
    const mockUsers: User[] = [
      { id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' }
    ];
    userServiceSpy.getAll.and.returnValue(of(mockUsers));

    service.login('admin', 'admin123').subscribe({
      next: (success) => {
        expect(success).toBeTrue();
        expect(service.currentUserValue).toBeTruthy();
        expect(service.currentUserValue?.username).toBe('admin');
        done();
      }
    });
  });

  it('should fail login with incorrect password', (done) => {
    const mockUsers: User[] = [
      { id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' }
    ];
    userServiceSpy.getAll.and.returnValue(of(mockUsers));

    service.login('admin', 'wrongpass').subscribe({
      next: (success) => {
        expect(success).toBeFalse();
        expect(service.currentUserValue).toBeNull();
        done();
      }
    });
  });

  it('should fail login with incorrect username', (done) => {
    const mockUsers: User[] = [
      { id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' }
    ];
    userServiceSpy.getAll.and.returnValue(of(mockUsers));

    service.login('wronguser', 'admin123').subscribe({
      next: (success) => {
        expect(success).toBeFalse();
        expect(service.currentUserValue).toBeNull();
        done();
      }
    });
  });

  it('should return current user from localStorage', () => {
    const mockUser = { id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' };
    localStorage.clear();
    localStorage.setItem('currentUser', JSON.stringify(mockUser));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: userServiceSpy },
        provideHttpClient()
      ]
    });
    const newService = TestBed.inject(AuthService);
    
    expect(newService.currentUserValue).toBeTruthy();
    expect(newService.currentUserValue?.username).toBe('admin');
  });

  it('should check if user is admin', () => {
    localStorage.clear();
    localStorage.setItem('currentUser', JSON.stringify({ 
      id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' 
    }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: userServiceSpy },
        provideHttpClient()
      ]
    });
    const newService = TestBed.inject(AuthService);
    
    expect(newService.isAdmin()).toBeTrue();
  });

  it('should check if user is not admin', () => {
    localStorage.setItem('currentUser', JSON.stringify({ 
      id: 2, username: 'user', password: 'user123', role: 'VIEWER' 
    }));
    const newService = TestBed.inject(AuthService);
    
    expect(newService.isAdmin()).toBeFalse();
  });

  it('should check if user has specific role', () => {
    localStorage.clear();
    localStorage.setItem('currentUser', JSON.stringify({ 
      id: 2, username: 'tech', password: 'tech123', role: 'TECH' 
    }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: userServiceSpy },
        provideHttpClient()
      ]
    });
    const newService = TestBed.inject(AuthService);
    
    expect(newService.hasRole('TECH')).toBeTrue();
    expect(newService.hasRole('ADMIN')).toBeFalse();
  });

  it('should logout user', () => {
    localStorage.setItem('currentUser', JSON.stringify({ 
      id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' 
    }));
    
    service.logout();
    expect(service.currentUserValue).toBeNull();
    expect(localStorage.getItem('currentUser')).toBeNull();
  });

  it('should check if user is authenticated', () => {
    localStorage.clear();
    expect(service.isAuthenticated()).toBeFalse();

    localStorage.setItem('currentUser', JSON.stringify({ 
      id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' 
    }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: userServiceSpy },
        provideHttpClient()
      ]
    });
    const newService = TestBed.inject(AuthService);
    
    expect(newService.isAuthenticated()).toBeTrue();
  });

  it('should register new user successfully', (done) => {
    const mockUsers: User[] = [];
    const newUser: Omit<User, 'id'> = { username: 'test', password: 'test123', role: 'VIEWER' };
    
    userServiceSpy.getAll.and.returnValue(of(mockUsers));
    userServiceSpy.create.and.returnValue(of({ id: 1, ...newUser }));

    service.register(newUser).subscribe(success => {
      expect(success).toBeTrue();
      expect(userServiceSpy.create).toHaveBeenCalled();
      done();
    });
  });

  it('should fail to register existing username', (done) => {
    const mockUsers: User[] = [
      { id: 1, username: 'test', password: 'test123', role: 'VIEWER' }
    ];
    const newUser: Omit<User, 'id'> = { username: 'test', password: 'newpass', role: 'VIEWER' };
    
    userServiceSpy.getAll.and.returnValue(of(mockUsers));

    service.register(newUser).subscribe(success => {
      expect(success).toBeFalse();
      expect(userServiceSpy.create).not.toHaveBeenCalled();
      done();
    });
  });

  it('should handle login error', (done) => {
    userServiceSpy.getAll.and.returnValue(throwError(() => new Error('Network error')));

    service.login('admin', 'admin123').subscribe({
      next: (success) => {
        expect(success).toBeFalse();
        done();
      }
    });
  });

  it('should have currentUser$ observable', (done) => {
    service.currentUser$.subscribe(user => {
      expect(user).toBeDefined();
      done();
    });
  });
});
