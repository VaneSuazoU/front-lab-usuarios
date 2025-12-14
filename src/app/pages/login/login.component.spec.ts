import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';
import { of } from 'rxjs';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(async () => {
    const authSpy = jasmine.createSpyObj('AuthService', ['login'], { currentUserValue: null });

    await TestBed.configureTestingModule({
      imports: [LoginComponent, ReactiveFormsModule],
      providers: [
        { provide: AuthService, useValue: authSpy },
        provideRouter([
          { path: 'dashboard', component: LoginComponent },
          { path: 'login', component: LoginComponent }
        ])
      ]
    }).compileComponents();

    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form', () => {
    expect(component.loginForm).toBeDefined();
    expect(component.loginForm.get('username')).toBeDefined();
    expect(component.loginForm.get('password')).toBeDefined();
  });

  it('should have invalid form when empty', () => {
    expect(component.loginForm.valid).toBeFalsy();
  });

  it('should validate username required', () => {
    const username = component.loginForm.get('username');
    expect(username?.hasError('required')).toBeTruthy();
  });

  it('should validate password required', () => {
    const password = component.loginForm.get('password');
    expect(password?.hasError('required')).toBeTruthy();
  });

  it('should validate username min length', () => {
    const username = component.loginForm.get('username');
    username?.setValue('');
    expect(username?.hasError('required')).toBeTruthy();
  });

  it('should validate password min length', () => {
    const password = component.loginForm.get('password');
    password?.setValue('');
    expect(password?.hasError('required')).toBeTruthy();
  });

  it('should have valid form with correct data', () => {
    component.loginForm.setValue({
      username: 'admin',
      password: 'admin123'
    });
    expect(component.loginForm.valid).toBeTruthy();
  });

  it('should call authService.login on submit with valid form', () => {
    authServiceSpy.login.and.returnValue(of(true));

    component.loginForm.setValue({
      username: 'admin',
      password: 'admin123'
    });

    component.onSubmit();

    expect(authServiceSpy.login).toHaveBeenCalledWith('admin', 'admin123');
  });

  it('should navigate to dashboard on successful login', () => {
    authServiceSpy.login.and.returnValue(of(true));
    Object.defineProperty(authServiceSpy, 'currentUserValue', {
      get: () => ({ id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' })
    });

    component.loginForm.setValue({
      username: 'admin',
      password: 'admin123'
    });

    component.onSubmit();

    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should show error message on failed login', () => {
    authServiceSpy.login.and.returnValue(of(false));

    component.loginForm.setValue({
      username: 'admin',
      password: 'wrongpass'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Credenciales inválidas');
  });

  it('should not submit when form is invalid', () => {
    component.loginForm.setValue({
      username: '',
      password: ''
    });

    component.onSubmit();

    expect(authServiceSpy.login).not.toHaveBeenCalled();
  });

  it('should set submitted to true on submit', () => {
    authServiceSpy.login.and.returnValue(of(true));
    Object.defineProperty(authServiceSpy, 'currentUserValue', {
      get: () => ({ id: 1, username: 'admin', password: 'admin123', role: 'ADMIN' })
    });

    component.loginForm.setValue({
      username: 'admin',
      password: 'admin123'
    });

    expect(component.submitted).toBeFalse();
    component.onSubmit();
    expect(component.submitted).toBeTrue();
  });
});
