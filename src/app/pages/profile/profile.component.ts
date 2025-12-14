import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { User } from '../../models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  profileForm: FormGroup;
  passwordForm: FormGroup;
  submitted = false;
  passwordSubmitted = false;
  successMessage = '';
  errorMessage = '';
  passwordSuccessMessage = '';
  passwordErrorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService
  ) {
    this.profileForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [
        Validators.required,
        Validators.minLength(6),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/)
      ]],
      confirmPassword: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    if (this.currentUser) {
      this.profileForm.patchValue({
        username: this.currentUser.username
      });
    }
  }

  get f() {
    return this.profileForm.controls;
  }

  get p() {
    return this.passwordForm.controls;
  }

  onSubmitProfile(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';

    if (this.profileForm.invalid || !this.currentUser) {
      return;
    }

    const updatedData = {
      username: this.profileForm.value.username,
      password: this.currentUser.password,
      role: this.currentUser.role
    };

    this.userService.update(this.currentUser.id, updatedData).subscribe({
      next: (updatedUser) => {
        // Actualizar el usuario actual en el servicio de autenticación
        const userToStore = { ...updatedUser };
        delete (userToStore as any).password;
        localStorage.setItem('currentUser', JSON.stringify(userToStore));
        
        this.currentUser = userToStore;
        this.successMessage = 'Perfil actualizado correctamente';
        this.submitted = false;
      },
      error: (error) => {
        this.errorMessage = 'Error al actualizar el perfil';
        console.error(error);
      }
    });
  }

  onSubmitPassword(): void {
    this.passwordSubmitted = true;
    this.passwordSuccessMessage = '';
    this.passwordErrorMessage = '';

    if (this.passwordForm.invalid || !this.currentUser) {
      return;
    }

    const { newPassword, confirmPassword } = this.passwordForm.value;

    if (newPassword !== confirmPassword) {
      this.passwordErrorMessage = 'Las contraseñas no coinciden';
      return;
    }

    const updatedData = {
      username: this.currentUser.username,
      password: newPassword,
      role: this.currentUser.role
    };

    this.userService.update(this.currentUser.id, updatedData).subscribe({
      next: (updatedUser) => {
        this.passwordSuccessMessage = 'Contraseña actualizada correctamente';
        this.passwordForm.reset();
        this.passwordSubmitted = false;
      },
      error: (error) => {
        this.passwordErrorMessage = 'Error al actualizar la contraseña';
        console.error(error);
      }
    });
  }
}
