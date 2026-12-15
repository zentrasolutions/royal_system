import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CategoriaService } from '../../core/services/categoria.service';
import { Categoria } from '../../models/categoria';
import { mensajeDeError } from '../../core/utils/errores';

@Component({
  imports: [FormsModule],
  selector: 'app-categorias',
  styleUrl: './categorias.css',
  templateUrl: './categorias.html',
})
export class Categorias implements OnInit {
  private categoriaService = inject(CategoriaService);

  categorias = signal<Categoria[]>([]);
  categoria: Categoria = this.categoriaVacia();
  mensajeError = signal('');

  ngOnInit() {
    this.listar();
  }

  listar() {
    this.categoriaService.listar().subscribe(data => this.categorias.set(data));
  }

  categoriaVacia(): Categoria {
    return { nombre: '', descripcion: '', activa: true };
  }

  editar(categoria: Categoria) {
    this.categoria = { ...categoria };
    this.mensajeError.set('');
  }

  cancelar(form: NgForm) {
    form.resetForm();
    this.categoria = this.categoriaVacia();
  }

  guardar(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const peticion = this.categoria.id
      ? this.categoriaService.actualizar(this.categoria.id, this.categoria)
      : this.categoriaService.registrar(this.categoria);

    peticion.subscribe({
      next: () => {
        this.cancelar(form);
        this.mensajeError.set('');
        this.listar();
      },
      error: err => this.mensajeError.set(mensajeDeError(err, 'No se pudo guardar la categoría.'))
    });
  }

  eliminar(categoria: Categoria) {
    if (confirm('¿Eliminar la categoría "' + categoria.nombre + '"?')) {
      this.categoriaService.eliminar(categoria.id!).subscribe({
        next: () => this.listar(),
        error: err => alert(mensajeDeError(err, 'No se pudo eliminar la categoría.'))
      });
    }
  }
}
