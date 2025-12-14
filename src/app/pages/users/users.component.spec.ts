import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { UsersComponent } from './users.component';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { of, throwError } from 'rxjs';
import { User } from '../../models/user.model';

describe('UsersComponent', () => {
  let component: UsersComponent;
  let fixture: ComponentFixture<UsersComponent>;
  let userService: jasmine.SpyObj<UserService>;
  let authService: jasmine.SpyObj<AuthService>;

  const mockUsers: User[] = [
    { id: 1, username: 'admin', password: 'Admin123', role: 'ADMIN' },
    { id: 2, username: 'viewer', password: 'Viewer123', role: 'VIEWER' }
  ];

  const mockCurrentUser: User = { id: 1, username: 'admin', password: 'Admin123', role: 'ADMIN' };

  beforeEach(async () => {
    const userServiceSpy = jasmine.createSpyObj('UserService', ['getAll', 'create', 'update', 'delete']);
    const authServiceSpy = jasmine.createSpyObj('AuthService', [], { currentUserValue: mockCurrentUser });

    await TestBed.configureTestingModule({
      imports: [UsersComponent, FormsModule],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        provideRouter([]),
        provideHttpClient()
      ]
    }).compileComponents();

    userService = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    
    userService.getAll.and.returnValue(of(mockUsers));
    
    fixture = TestBed.createComponent(UsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load users on init', () => {
    expect(userService.getAll).toHaveBeenCalled();
    expect(component.users.length).toBe(2);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading users', (done) => {
    const errorService = jasmine.createSpyObj('UserService', ['getAll']);
    errorService.getAll.and.returnValue(throwError(() => new Error('Error')));
    
    const errorComponent = new UsersComponent(errorService, authService);
    errorComponent.ngOnInit();
    
    setTimeout(() => {
      expect(errorComponent.errorMessage).toBe('Error al cargar usuarios');
      expect(errorComponent.loading).toBeFalse();
      done();
    }, 100);
  });

  it('should set editing user on edit', () => {
    component.onEdit(mockUsers[0]);

    expect(component.editingUser).toEqual(mockUsers[0]);
    expect(component.showAddForm).toBeFalse();
  });

  it('should update user successfully', () => {
    component.editingUser = { ...mockUsers[0] };
    userService.update.and.returnValue(of(mockUsers[0]));
    userService.getAll.and.returnValue(of(mockUsers));

    component.onSaveEdit();

    expect(userService.update).toHaveBeenCalledWith(1, jasmine.objectContaining({
      id: 1,
      username: 'admin',
      role: 'ADMIN'
    }));
    expect(component.successMessage).toBe('Usuario actualizado correctamente');
  });

  it('should handle error when updating user', () => {
    component.editingUser = { ...mockUsers[0] };
    userService.update.and.returnValue(throwError(() => new Error('Error')));

    component.onSaveEdit();

    expect(component.errorMessage).toBe('Error al actualizar usuario');
    expect(component.loading).toBeFalse();
  });

  it('should cancel edit', () => {
    component.editingUser = { ...mockUsers[0] };
    component.onCancelEdit();

    expect(component.editingUser).toBeNull();
  });

  it('should delete user successfully', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    userService.delete.and.returnValue(of(void 0));
    userService.getAll.and.returnValue(of([mockUsers[1]]));

    component.onDelete(1);

    expect(userService.delete).toHaveBeenCalledWith(1);
    expect(component.successMessage).toBe('Usuario eliminado correctamente');
  });

  it('should not delete user when confirmation is cancelled', () => {
    spyOn(window, 'confirm').and.returnValue(false);

    component.onDelete(1);

    expect(userService.delete).not.toHaveBeenCalled();
  });

  it('should handle error when deleting user', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    userService.delete.and.returnValue(throwError(() => new Error('Error')));

    component.onDelete(1);

    expect(component.errorMessage).toBe('Error al eliminar usuario');
  });

  it('should show add form', () => {
    component.onShowAddForm();

    expect(component.showAddForm).toBeTrue();
    expect(component.editingUser).toBeNull();
    expect(component.newUser.role).toBe('VIEWER');
  });

  it('should create user successfully', () => {
    component.newUser = { username: 'newuser', password: 'NewUser123', role: 'VIEWER' };
    userService.create.and.returnValue(of({ id: 3, username: 'newuser', password: 'NewUser123', role: 'VIEWER' }));
    userService.getAll.and.returnValue(of([...mockUsers, { id: 3, username: 'newuser', password: 'NewUser123', role: 'VIEWER' }]));

    component.onAddUser();

    expect(userService.create).toHaveBeenCalled();
    expect(component.successMessage).toBe('Usuario creado correctamente');
    expect(component.showAddForm).toBeFalse();
  });

  it('should validate password pattern when creating user', () => {
    component.newUser = { username: 'newuser', password: 'weak', role: 'VIEWER' };

    component.onAddUser();

    expect(component.errorMessage).toContain('La contraseña debe tener mínimo 6 caracteres');
    expect(userService.create).not.toHaveBeenCalled();
  });

  it('should show error when required fields are missing', () => {
    component.newUser = { username: 'newuser' };

    component.onAddUser();

    expect(component.errorMessage).toBe('Todos los campos son requeridos');
    expect(userService.create).not.toHaveBeenCalled();
  });

  it('should handle error when creating user', () => {
    component.newUser = { username: 'newuser', password: 'NewUser123', role: 'VIEWER' };
    userService.create.and.returnValue(throwError(() => new Error('Error')));

    component.onAddUser();

    expect(component.errorMessage).toBe('Error al crear usuario');
  });

  it('should cancel add', () => {
    component.showAddForm = true;
    component.newUser = { username: 'test', password: 'Test123', role: 'VIEWER' };

    component.onCancelAdd();

    expect(component.showAddForm).toBeFalse();
    expect(component.newUser).toEqual({});
  });
});
