import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ClienteService } from '../../core/services/cliente.service';
import { Cliente } from '../../models/cliente';
import { mensajeDeError } from '../../core/utils/errores';

@Component({
  imports: [FormsModule],
  selector: 'app-clientes',
  styleUrl: './clientes.css',
  templateUrl: './clientes.html',
})
export class Clientes implements OnInit {
  private clienteService = inject(ClienteService);

  clientes = signal<Cliente[]>([]);
  busqueda = '';

  mostrarFormulario = false;
  cliente: Cliente = this.clienteVacio();
  mensajeError = signal('');

  ngOnInit() {
    this.listar();
  }

  listar() {
    this.clienteService.listar().subscribe(data => this.clientes.set(data));
  }

  get clientesFiltrados() {
    const texto = this.busqueda.toLowerCase();
    return this.clientes().filter(c => {
      const nombreCompleto = (c.nombre + ' ' + (c.apellido ?? '')).toLowerCase();
      return nombreCompleto.includes(texto) || (c.telefono ?? '').includes(texto);
    });
  }

  clienteVacio(): Cliente {
    return { nombre: '', apellido: '', correo: '', telefono: '', direccion: '' };
  }

  nuevo() {
    this.cliente = this.clienteVacio();
    this.mensajeError.set('');
    this.mostrarFormulario = true;
  }

  editar(cliente: Cliente) {
    this.cliente = { ...cliente };
    this.mensajeError.set('');
    this.mostrarFormulario = true;
  }

  guardar(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    // El backend valida el correo con @Email, así que si está vacío no se envía
    const datos = { ...this.cliente, correo: this.cliente.correo || undefined };

    const peticion = this.cliente.id
      ? this.clienteService.actualizar(this.cliente.id, datos)
      : this.clienteService.registrar(datos);

    peticion.subscribe({
      next: () => {
        this.mostrarFormulario = false;
        this.listar();
      },
      error: err => this.mensajeError.set(mensajeDeError(err, 'No se pudo guardar el cliente.'))
    });
  }

  eliminar(cliente: Cliente) {
    if (confirm('¿Eliminar al cliente "' + cliente.nombre + '"?')) {
      this.clienteService.eliminar(cliente.id!).subscribe({
        next: () => this.listar(),
        error: err => alert(mensajeDeError(err, 'No se pudo eliminar el cliente.'))
      });
    }
  }
}
