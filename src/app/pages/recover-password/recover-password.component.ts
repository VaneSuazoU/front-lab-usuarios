import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-recover-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './recover-password.component.html',
  styleUrls: ['./recover-password.component.css']
})
export class RecoverPasswordComponent {
  recoverForm: FormGroup;
  submitted = false;
  successMessage = '';
  errorMessage = '';
  loading = false;
  recoveredPassword = '';

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router
  ) {
    this.recoverForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  get f() {
    return this.recoverForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';
    this.recoveredPassword = '';

    if (this.recoverForm.invalid) {
      return;
    }

    this.loading = true;
    const { username } = this.recoverForm.value;

    this.userService.getAll().subscribe({
      next: (users) => {
        this.loading = false;
        const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
        if (user) {
          this.recoveredPassword = user.password;
          this.successMessage = 'Usuario encontrado. Tu contraseña es:';
        } else {
          this.errorMessage = 'No existe una cuenta con este nombre de usuario.';
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Error al procesar la solicitud. Intenta nuevamente.';
        console.error(error);
      }
    });
  }
}
