import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { User } from '../models/user.model';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserService]
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
    
    // Flush la petición inicial del constructor
    const req = httpMock.expectOne('/api/users');
    req.flush([]);
  });

  afterEach(() => {
    // Verificar y limpiar cualquier petición pendiente
    const pending = httpMock.match(() => true);
    pending.forEach(req => req.flush([]));
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all users', (done) => {
    const mockUsers: User[] = [
      { id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' },
      { id: 2, username: 'maria', password: 'maria123', role: 'TECH' }
    ];

    service.getAll().subscribe(users => {
      expect(users.length).toBe(2);
      expect(users).toEqual(mockUsers);
      done();
    });

    const req = httpMock.expectOne('/api/users');
    expect(req.request.method).toBe('GET');
    req.flush(mockUsers);
  });

  it('should get user by id', (done) => {
    const mockUser: User = { id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' };

    service.getById(1).subscribe(user => {
      expect(user).toEqual(mockUser);
      done();
    });

    const req = httpMock.expectOne('/api/users/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockUser);
  });

  it('should create user', (done) => {
    const newUser: Omit<User, 'id'> = { username: 'test', password: 'test123', role: 'VIEWER' };
    const createdUser: User = { id: 3, ...newUser };

    service.create(newUser).subscribe(user => {
      expect(user.id).toBe(3);
      expect(user.username).toBe('test');
      done();
    });

    const req = httpMock.expectOne('/api/users');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newUser);
    req.flush(createdUser);

    const reloadReq = httpMock.expectOne('/api/users');
    reloadReq.flush([createdUser]);
  });

  it('should update user', (done) => {
    const updatedUser: User = { id: 1, username: 'admin', password: 'newpass123', role: 'ADMIN' };

    service.update(1, updatedUser).subscribe(user => {
      expect(user.password).toBe('newpass123');
      done();
    });

    const req = httpMock.expectOne('/api/users/1');
    expect(req.request.method).toBe('PUT');
    req.flush(updatedUser);

    const reloadReq = httpMock.expectOne('/api/users');
    reloadReq.flush([updatedUser]);
  });

  it('should delete user', (done) => {
    service.delete(1).subscribe(() => {
      expect(true).toBeTruthy();
      done();
    });

    const req = httpMock.expectOne('/api/users/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    const reloadReq = httpMock.expectOne('/api/users');
    reloadReq.flush([]);
  });

  it('should have users$ observable', (done) => {
    service.users$.subscribe(users => {
      expect(users).toBeDefined();
      expect(Array.isArray(users)).toBeTruthy();
      done();
    });
  });

  it('should handle HTTP error gracefully', (done) => {
    service.getAll().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error).toBeTruthy();
        done();
      }
    });

    const req = httpMock.expectOne('/api/users');
    req.error(new ProgressEvent('Network error'), { status: 500, statusText: 'Server Error' });
  });

  it('should propagate error on getById', (done) => {
    service.getById(99).subscribe({
      next: () => fail('should fail'),
      error: err => {
        expect(err.status).toBe(404);
        done();
      }
    });

    const req = httpMock.expectOne('/api/users/99');
    req.flush('not found', { status: 404, statusText: 'Not Found' });
  });

  it('should propagate error on create', (done) => {
    service.create({ username: 'x', password: 'x', role: 'VIEWER' }).subscribe({
      next: () => fail('should fail'),
      error: err => {
        expect(err.status).toBe(400);
        done();
      }
    });

    const req = httpMock.expectOne('/api/users');
    req.flush('bad', { status: 400, statusText: 'Bad Request' });
  });

  it('should propagate error on update', (done) => {
    service.update(1, { username: 'err' }).subscribe({
      next: () => fail('should fail'),
      error: err => {
        expect(err.status).toBe(500);
        done();
      }
    });

    const req = httpMock.expectOne('/api/users/1');
    req.flush('server', { status: 500, statusText: 'Server Error' });
  });

  it('should propagate error on delete', (done) => {
    service.delete(2).subscribe({
      next: () => fail('should fail'),
      error: err => {
        expect(err.status).toBe(503);
        done();
      }
    });

    const req = httpMock.expectOne('/api/users/2');
    req.flush('down', { status: 503, statusText: 'Service Unavailable' });
  });
});
