import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { InventarioService } from '../../core/services/inventario.service';
import { ProductoService } from '../../core/services/producto.service';
import { Movimiento } from '../../models/movimiento';
import { Producto } from '../../models/producto';
import { mensajeDeError } from '../../core/utils/errores';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-inventario',
  styleUrl: './inventario.css',
  templateUrl: './inventario.html',
})
export class Inventario implements OnInit {
  private inventarioService = inject(InventarioService);
  private productoService = inject(ProductoService);

  movimientos = signal<Movimiento[]>([]);
  productos = signal<Producto[]>([]);
  filtroTipo = '';
  filtroProducto = '';

  // Formulario de ajuste
  idProducto = 0;
  tipoAjuste = 'AUMENTAR';
  cantidad = 1;
  motivo = '';
  mensaje = signal('');
  mensajeError = signal('');

  ngOnInit() {
    this.listar();
  }

  listar() {
    this.inventarioService.listarMovimientos().subscribe(data => this.movimientos.set(data));
    this.productoService.listarActivos().subscribe(data => this.productos.set(data));
  }

  get movimientosFiltrados() {
    const texto = this.filtroProducto.toLowerCase();
    return this.movimientos().filter(m =>
      (this.filtroTipo === '' || m.tipo === this.filtroTipo) && m.producto.toLowerCase().includes(texto)
    );
  }

  get productoSeleccionado() {
    return this.productos().find(p => p.id === this.idProducto);
  }

  // El backend recibe un solo número: positivo suma y negativo resta
  get cambio() {
    return this.tipoAjuste === 'AUMENTAR' ? this.cantidad : -this.cantidad;
  }

  get stockResultante() {
    return (this.productoSeleccionado?.stock ?? 0) + this.cambio;
  }

  registrar(form: NgForm) {
    this.mensaje.set('');
    this.mensajeError.set('');

    if (form.invalid || this.idProducto === 0 || this.cantidad < 1) {
      this.mensajeError.set('Selecciona un producto, una cantidad y escribe el motivo.');
      return;
    }
    if (this.stockResultante < 0) {
      this.mensajeError.set('No puedes retirar más unidades de las que hay en stock.');
      return;
    }

    const ajuste = { productoId: this.idProducto, cambio: this.cambio, motivo: this.motivo };

    this.inventarioService.ajustar(ajuste).subscribe({
      next: () => {
        this.mensaje.set('Ajuste registrado correctamente.');
        this.cantidad = 1;
        this.motivo = '';
        this.listar();
      },
      error: err => this.mensajeError.set(mensajeDeError(err, 'No se pudo registrar el ajuste.'))
    });
  }
}
