import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductoService } from '../../core/services/producto.service';
import { ClienteService } from '../../core/services/cliente.service';
import { VentaService } from '../../core/services/venta.service';
import { Producto } from '../../models/producto';
import { Cliente } from '../../models/cliente';
import { mensajeDeError } from '../../core/utils/errores';

interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

@Component({
  imports: [RouterLink, FormsModule, CurrencyPipe],
  selector: 'app-nueva-venta',
  styleUrl: './nueva-venta.css',
  templateUrl: './nueva-venta.html',
})
export class NuevaVenta implements OnInit {
  private productoService = inject(ProductoService);
  private clienteService = inject(ClienteService);
  private ventaService = inject(VentaService);
  private router = inject(Router);

  productos = signal<Producto[]>([]);
  clientes = signal<Cliente[]>([]);

  busqueda = '';
  clienteId: number | null = null;
  carrito: ItemCarrito[] = [];
  guardando = signal(false);
  mensajeError = signal('');

  ngOnInit() {
    this.productoService.listarActivos().subscribe(data => this.productos.set(data));
    this.clienteService.listar().subscribe(data => this.clientes.set(data));
  }

  // Solo se muestran productos con stock que coincidan con la búsqueda
  get productosEncontrados() {
    if (this.busqueda.trim() === '') {
      return [];
    }
    const texto = this.busqueda.toLowerCase();
    return this.productos()
      .filter(p => p.stock > 0)
      .filter(p => p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto))
      .slice(0, 6);
  }

  get total() {
    return this.carrito.reduce((suma, item) => suma + item.producto.precioVenta * item.cantidad, 0);
  }

  agregar(producto: Producto) {
    const item = this.carrito.find(i => i.producto.id === producto.id);
    if (item) {
      if (item.cantidad < producto.stock) {
        item.cantidad++;
      }
    } else {
      this.carrito.push({ producto, cantidad: 1 });
    }
    this.busqueda = '';
  }

  cambiarCantidad(item: ItemCarrito, valor: number) {
    const nueva = item.cantidad + valor;
    if (nueva >= 1 && nueva <= item.producto.stock) {
      item.cantidad = nueva;
    }
  }

  quitar(item: ItemCarrito) {
    this.carrito = this.carrito.filter(i => i !== item);
  }

  registrarVenta() {
    if (this.carrito.length === 0) {
      this.mensajeError.set('Agrega al menos un producto.');
      return;
    }

    this.guardando.set(true);
    this.mensajeError.set('');

    const venta = {
      clienteId: this.clienteId,
      detalles: this.carrito.map(i => ({ productoId: i.producto.id, cantidad: i.cantidad }))
    };

    this.ventaService.registrar(venta).subscribe({
      next: () => this.router.navigate(['/admin/ventas']),
      error: err => {
        this.mensajeError.set(mensajeDeError(err, 'No se pudo registrar la venta.'));
        this.guardando.set(false);
      }
    });
  }
}
