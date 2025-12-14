import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css'
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';
  editingUser: User | null = null;
  newUser: Partial<User> = {};
  showAddForm = false;
  currentUser: User | null = null;

  constructor(
    private userService: UserService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';
    this.userService.getAll().subscribe({
      next: (data) => {
        this.users = data;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = 'Error al cargar usuarios';
        this.loading = false;
        console.error(err);
      }
    });
  }

  onEdit(user: User): void {
    this.editingUser = { ...user };
    this.showAddForm = false;
    this.errorMessage = '';
    this.successMessage = '';
  }

  onSaveEdit(): void {
    if (this.editingUser && this.editingUser.id) {
      this.loading = true;
      this.userService.update(this.editingUser.id, this.editingUser).subscribe({
        next: () => {
          this.successMessage = 'Usuario actualizado correctamente';
          this.loadUsers();
          this.editingUser = null;
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err) => {
          this.errorMessage = 'Error al actualizar usuario';
          this.loading = false;
          console.error(err);
        }
      });
    }
  }

  onCancelEdit(): void {
    this.editingUser = null;
    this.errorMessage = '';
  }

  onDelete(id: number): void {
    if (confirm('¿Está seguro de eliminar este usuario?')) {
      this.loading = true;
      this.userService.delete(id).subscribe({
        next: () => {
          this.successMessage = 'Usuario eliminado correctamente';
          this.loadUsers();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err) => {
          this.errorMessage = 'Error al eliminar usuario';
          this.loading = false;
          console.error(err);
        }
      });
    }
  }

  onShowAddForm(): void {
    this.showAddForm = true;
    this.editingUser = null;
    this.newUser = { role: 'VIEWER' };
    this.errorMessage = '';
    this.successMessage = '';
  }

  onAddUser(): void {
    if (this.newUser.username && this.newUser.password && this.newUser.role) {
      // Validar patrón de contraseña
      const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
      if (!passwordPattern.test(this.newUser.password)) {
        this.errorMessage = 'La contraseña debe tener mínimo 6 caracteres, incluir mayúscula, minúscula y número';
        return;
      }

      this.loading = true;
      this.userService.create(this.newUser as Omit<User, 'id'>).subscribe({
        next: () => {
          this.successMessage = 'Usuario creado correctamente';
          this.loadUsers();
          this.showAddForm = false;
          this.newUser = {};
          this.loading = false;
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err) => {
          this.errorMessage = 'Error al crear usuario';
          this.loading = false;
          console.error(err);
        }
      });
    } else {
      this.errorMessage = 'Todos los campos son requeridos';
    }
  }

  onCancelAdd(): void {
    this.showAddForm = false;
    this.newUser = {};
    this.errorMessage = '';
  }
}
