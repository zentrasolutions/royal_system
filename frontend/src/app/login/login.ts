import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { mensajeDeError } from '../core/utils/errores';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  correo = '';
  contrasena = '';
  verContrasena = false;
  cargando = signal(false);
  mensajeError = signal('');

  ngOnInit() {
    // Si ya inició sesión lo mandamos directo al panel
    if (this.authService.estaLogueado()) {
      this.router.navigate(['/admin']);
    }
  }

  ingresar(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.mensajeError.set('');

    this.authService.login({ correo: this.correo, contrasena: this.contrasena }).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: err => {
        this.mensajeError.set(mensajeDeError(err, 'Correo o contraseña incorrectos.'));
        this.cargando.set(false);
      }
    });
  }
}
