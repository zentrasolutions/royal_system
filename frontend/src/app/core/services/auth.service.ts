import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from '../../models/usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private url = environment.apiUrl + '/auth';

  // POST /api/auth/login
  login(datos: LoginRequest) {
    return this.http.post<LoginResponse>(this.url + '/login', datos).pipe(
      tap(respuesta => {
        localStorage.setItem('token', respuesta.token);
        localStorage.setItem('nombre', respuesta.nombre);
        localStorage.setItem('rol', respuesta.rol);
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('nombre');
    localStorage.removeItem('rol');
    this.router.navigate(['/login']);
  }

  getToken() {
    return localStorage.getItem('token');
  }

  getNombre() {
    return localStorage.getItem('nombre') ?? '';
  }

  getRol() {
    return localStorage.getItem('rol') ?? '';
  }

  estaLogueado() {
    return this.getToken() != null;
  }

  esAdmin() {
    return this.getRol() === 'ADMIN';
  }
}
