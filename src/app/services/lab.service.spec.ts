import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LabService } from './lab.service';
import { Lab } from '../models/lab.model';

describe('LabService', () => {
  let service: LabService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LabService]
    });
    service = TestBed.inject(LabService);
    httpMock = TestBed.inject(HttpTestingController);
    
    // Flush la petición inicial del constructor
    const req = httpMock.expectOne('/api/labs');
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

  it('should get all labs', (done) => {
    const mockLabs: Lab[] = [
      { id: 1, name: 'Lab Central', address: 'Av. Principal 123' }
    ];

    service.getAll().subscribe(labs => {
      expect(labs.length).toBe(1);
      expect(labs).toEqual(mockLabs);
      done();
    });

    const req = httpMock.expectOne('/api/labs');
    expect(req.request.method).toBe('GET');
    req.flush(mockLabs);
  });

  it('should get lab by id', (done) => {
    const mockLab: Lab = { id: 1, name: 'Lab Central', address: 'Av. Principal 123' };

    service.getById(1).subscribe(lab => {
      expect(lab).toEqual(mockLab);
      done();
    });

    const req = httpMock.expectOne('/api/labs/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockLab);
  });

  it('should create lab', (done) => {
    const newLab: Omit<Lab, 'id'> = { name: 'Lab Test', address: 'Building B' };
    const createdLab: Lab = { id: 2, ...newLab };

    service.create(newLab).subscribe(lab => {
      expect(lab.id).toBe(2);
      expect(lab.name).toBe('Lab Test');
      done();
    });

    const req = httpMock.expectOne('/api/labs');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newLab);
    req.flush(createdLab);
  });

  it('should update lab', (done) => {
    const updatedLab: Lab = { id: 1, name: 'Updated Lab', address: 'Building C' };

    service.update(1, updatedLab).subscribe(lab => {
      expect(lab.name).toBe('Updated Lab');
      done();
    });

    const req = httpMock.expectOne('/api/labs/1');
    expect(req.request.method).toBe('PUT');
    req.flush(updatedLab);
  });

  it('should delete lab', (done) => {
    service.delete(1).subscribe(() => {
      expect(true).toBeTruthy();
      done();
    });

    const req = httpMock.expectOne('/api/labs/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should have labs$ observable', (done) => {
    service.labs$.subscribe(labs => {
      expect(labs).toBeDefined();
      expect(Array.isArray(labs)).toBeTruthy();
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

    const req = httpMock.expectOne('/api/labs');
    req.error(new ProgressEvent('Network error'), { status: 500, statusText: 'Server Error' });
  });
});
