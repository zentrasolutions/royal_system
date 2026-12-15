import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { UsuarioService } from '../../core/services/usuario.service';
import { Usuario } from '../../models/usuario';
import { mensajeDeError } from '../../core/utils/errores';

@Component({
  imports: [FormsModule],
  selector: 'app-usuarios',
  styleUrl: './usuarios.css',
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {
  private usuarioService = inject(UsuarioService);

  usuarios = signal<Usuario[]>([]);
  mostrarFormulario = false;
  usuario: Usuario = this.usuarioVacio();
  mensajeError = signal('');

  ngOnInit() {
    this.listar();
  }

  listar() {
    this.usuarioService.listar().subscribe(data => this.usuarios.set(data));
  }

  usuarioVacio(): Usuario {
    return { nombre: '', correo: '', contrasena: '', rol: 'EMPLEADO', activo: true };
  }

  nuevo() {
    this.usuario = this.usuarioVacio();
    this.mensajeError.set('');
    this.mostrarFormulario = true;
  }

  editar(usuario: Usuario) {
    // Si la contraseña se deja vacía, el backend mantiene la actual
    this.usuario = { ...usuario, contrasena: '' };
    this.mensajeError.set('');
    this.mostrarFormulario = true;
  }

  guardar(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const datos = { ...this.usuario, contrasena: this.usuario.contrasena || null };
    const peticion = this.usuario.id
      ? this.usuarioService.actualizar(this.usuario.id, datos)
      : this.usuarioService.registrar(datos);

    peticion.subscribe({
      next: () => {
        this.mostrarFormulario = false;
        this.listar();
      },
      error: err => this.mensajeError.set(mensajeDeError(err, 'No se pudo guardar el usuario.'))
    });
  }

  desactivar(usuario: Usuario) {
    if (confirm('¿Desactivar a ' + usuario.nombre + '? Ya no podrá iniciar sesión.')) {
      this.usuarioService.desactivar(usuario.id!).subscribe({
        next: () => this.listar(),
        error: err => alert(mensajeDeError(err, 'No se pudo desactivar el usuario.'))
      });
    }
  }

  activar(usuario: Usuario) {
    const datos = { ...usuario, contrasena: null, activo: true };
    this.usuarioService.actualizar(usuario.id!, datos).subscribe(() => this.listar());
  }
}
