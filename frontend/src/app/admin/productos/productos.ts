import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ProductoService } from '../../core/services/producto.service';
import { CategoriaService } from '../../core/services/categoria.service';
import { Producto, ProductoRequest } from '../../models/producto';
import { Categoria } from '../../models/categoria';
import { mensajeDeError } from '../../core/utils/errores';

@Component({
  imports: [FormsModule, CurrencyPipe],
  selector: 'app-productos',
  styleUrl: './productos.css',
  templateUrl: './productos.html',
})
export class Productos implements OnInit {
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);

  productos = signal<Producto[]>([]);
  categorias = signal<Categoria[]>([]);
  busqueda = '';
  verInactivos = false;

  // Formulario
  mostrarFormulario = false;
  idEditando: number | null = null;
  producto: ProductoRequest = this.productoVacio();
  guardando = signal(false);
  mensajeError = signal('');

  ngOnInit() {
    this.listar();
    this.categoriaService.listar().subscribe(data => this.categorias.set(data));
  }

  listar() {
    this.productoService.listar().subscribe(data => this.productos.set(data));
  }

  get productosFiltrados() {
    const texto = this.busqueda.toLowerCase();
    return this.productos().filter(p => {
      const coincideTexto = p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto);
      return coincideTexto && (this.verInactivos || p.activo);
    });
  }

  productoVacio(): ProductoRequest {
    return { codigo: '', nombre: '', descripcion: '', imagenUrl: '', precioCompra: 0, precioVenta: 0, stockMinimo: 2, categoriaId: 0, activo: true };
  }

  // Convierte la respuesta del backend al formato que pide para guardar
  aRequest(p: Producto): ProductoRequest {
    return {
      codigo: p.codigo, nombre: p.nombre, descripcion: p.descripcion ?? '', imagenUrl: p.imagenUrl ?? '',
      precioCompra: p.precioCompra, precioVenta: p.precioVenta, stockMinimo: p.stockMinimo,
      categoriaId: p.categoriaId, activo: p.activo
    };
  }

  nuevo() {
    this.idEditando = null;
    this.producto = this.productoVacio();
    this.mensajeError.set('');
    this.mostrarFormulario = true;
  }

  editar(p: Producto) {
    this.idEditando = p.id;
    this.producto = this.aRequest(p);
    this.mensajeError.set('');
    this.mostrarFormulario = true;
  }

  get ganancia() {
    return this.producto.precioVenta - this.producto.precioCompra;
  }

  guardar(form: NgForm) {
    if (form.invalid || this.producto.categoriaId === 0) {
      form.control.markAllAsTouched();
      this.mensajeError.set('Completa los campos obligatorios.');
      return;
    }

    this.guardando.set(true);
    const peticion = this.idEditando
      ? this.productoService.actualizar(this.idEditando, this.producto)
      : this.productoService.registrar(this.producto);

    peticion.subscribe({
      next: () => {
        this.mostrarFormulario = false;
        this.guardando.set(false);
        this.listar();
      },
      error: err => {
        this.mensajeError.set(mensajeDeError(err, 'No se pudo guardar el producto.'));
        this.guardando.set(false);
      }
    });
  }

  desactivar(p: Producto) {
    if (confirm('¿Desactivar "' + p.nombre + '"? Dejará de mostrarse en la tienda y en las ventas.')) {
      this.productoService.desactivar(p.id).subscribe(() => this.listar());
    }
  }

  activar(p: Producto) {
    const datos = { ...this.aRequest(p), activo: true };
    this.productoService.actualizar(p.id, datos).subscribe(() => this.listar());
  }
}
