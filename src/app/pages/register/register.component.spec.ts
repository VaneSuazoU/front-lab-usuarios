import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../services/auth.service';
import { of } from 'rxjs';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(async () => {
    const authSpy = jasmine.createSpyObj('AuthService', ['register']);

    await TestBed.configureTestingModule({
      imports: [RegisterComponent, ReactiveFormsModule],
      providers: [
        { provide: AuthService, useValue: authSpy },
        provideRouter([
          { path: 'login', component: RegisterComponent }
        ])
      ]
    }).compileComponents();

    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have invalid form when empty', () => {
    expect(component.registerForm.valid).toBeFalsy();
  });

  it('should validate username required', () => {
    const username = component.registerForm.get('username');
    expect(username?.hasError('required')).toBeTruthy();
  });

  it('should validate username min length', () => {
    const username = component.registerForm.get('username');
    username?.setValue('ab');
    expect(username?.hasError('minlength')).toBeTruthy();
  });

  it('should validate password required', () => {
    const password = component.registerForm.get('password');
    expect(password?.hasError('required')).toBeTruthy();
  });

  it('should validate password min length', () => {
    const password = component.registerForm.get('password');
    password?.setValue('12345');
    expect(password?.hasError('minlength')).toBeTruthy();
  });

  it('should validate password pattern', () => {
    const password = component.registerForm.get('password');
    password?.setValue('weakpass');
    expect(password?.hasError('pattern')).toBeTruthy();
  });

  it('should accept valid password', () => {
    const password = component.registerForm.get('password');
    password?.setValue('Test123');
    expect(password?.hasError('pattern')).toBeFalsy();
  });

  it('should validate confirm password required', () => {
    const confirmPassword = component.registerForm.get('confirmPassword');
    expect(confirmPassword?.hasError('required')).toBeTruthy();
  });

  it('should validate password match', () => {
    component.registerForm.patchValue({
      password: 'Test123',
      confirmPassword: 'Test456'
    });
    expect(component.registerForm.hasError('passwordMismatch')).toBeTruthy();
  });

  it('should pass when passwords match', () => {
    component.registerForm.patchValue({
      password: 'Test123',
      confirmPassword: 'Test123'
    });
    expect(component.registerForm.hasError('passwordMismatch')).toBeFalsy();
  });

  it('should validate role required', () => {
    const role = component.registerForm.get('role');
    role?.setValue('');
    expect(role?.hasError('required')).toBeTruthy();
  });

  it('should have valid form with correct data', () => {
    component.registerForm.setValue({
      username: 'testuser',
      password: 'Test123',
      confirmPassword: 'Test123',
      role: 'VIEWER'
    });
    expect(component.registerForm.valid).toBeTruthy();
  });

  it('should call authService.register on submit with valid form', () => {
    authServiceSpy.register.and.returnValue(of(true));

    component.registerForm.setValue({
      username: 'testuser',
      password: 'Test123',
      confirmPassword: 'Test123',
      role: 'VIEWER'
    });

    component.onSubmit();

    expect(authServiceSpy.register).toHaveBeenCalled();
  });

  it('should navigate to login on successful registration', (done) => {
    authServiceSpy.register.and.returnValue(of(true));

    component.registerForm.setValue({
      username: 'testuser',
      password: 'Test123',
      confirmPassword: 'Test123',
      role: 'VIEWER'
    });

    component.onSubmit();

    setTimeout(() => {
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
      done();
    }, 2100);
  });

  it('should show error when username already exists', () => {
    authServiceSpy.register.and.returnValue(of(false));

    component.registerForm.setValue({
      username: 'existinguser',
      password: 'Test123',
      confirmPassword: 'Test123',
      role: 'VIEWER'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('El usuario ya está registrado');
  });

  it('should not submit when form is invalid', () => {
    component.registerForm.setValue({
      username: '',
      password: '',
      confirmPassword: '',
      role: ''
    });

    component.onSubmit();

    expect(authServiceSpy.register).not.toHaveBeenCalled();
  });

  it('should set loading state during submission', () => {
    authServiceSpy.register.and.returnValue(of(true));

    component.registerForm.setValue({
      username: 'testuser',
      password: 'Test123',
      confirmPassword: 'Test123',
      role: 'VIEWER'
    });

    expect(component.loading).toBeFalse();
    component.onSubmit();
    fixture.detectChanges();
    expect(component.loading).toBeFalse();
  });
});
