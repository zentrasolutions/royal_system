import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../core/services/pedido.service';
import { ProductoService } from '../../core/services/producto.service';
import { Pedido } from '../../models/pedido';
import { Producto } from '../../models/producto';
import { mensajeDeError } from '../../core/utils/errores';

interface LineaPedido {
  producto: Producto;
  cantidad: number;
}

@Component({
  imports: [FormsModule, DatePipe, CurrencyPipe],
  selector: 'app-pedidos',
  styleUrl: './pedidos.css',
  templateUrl: './pedidos.html',
})
export class Pedidos implements OnInit {
  private pedidoService = inject(PedidoService);
  private productoService = inject(ProductoService);

  pedidos = signal<Pedido[]>([]);
  productos = signal<Producto[]>([]);
  filtroEstado = 'PENDIENTE';

  // Formulario de nuevo pedido
  mostrarFormulario = false;
  proveedor = '';
  busqueda = '';
  lineas: LineaPedido[] = [];
  guardando = signal(false);
  mensajeError = signal('');

  ngOnInit() {
    this.listar();
  }

  listar() {
    this.pedidoService.listar().subscribe(data => this.pedidos.set(data));
  }

  get pedidosFiltrados() {
    return this.pedidos().filter(p => this.filtroEstado === '' || p.estado === this.filtroEstado);
  }

  recibir(pedido: Pedido) {
    if (confirm('¿Confirmas que llegó el pedido N° ' + pedido.id + '? Las cantidades se sumarán al stock.')) {
      this.pedidoService.recibir(pedido.id).subscribe({
        next: () => this.listar(),
        error: err => alert(mensajeDeError(err, 'No se pudo recibir el pedido.'))
      });
    }
  }

  cancelar(pedido: Pedido) {
    if (confirm('¿Cancelar el pedido N° ' + pedido.id + '?')) {
      this.pedidoService.cancelar(pedido.id).subscribe({
        next: () => this.listar(),
        error: err => alert(mensajeDeError(err, 'No se pudo cancelar el pedido.'))
      });
    }
  }

  // ----- Nuevo pedido -----

  nuevo() {
    this.proveedor = '';
    this.busqueda = '';
    this.lineas = [];
    this.mensajeError.set('');
    this.mostrarFormulario = true;
    // Se cargan aquí para tener el stock actualizado
    this.productoService.listarActivos().subscribe(data => this.productos.set(data));
  }

  get productosEncontrados() {
    if (this.busqueda.trim() === '') {
      return [];
    }
    const texto = this.busqueda.toLowerCase();
    return this.productos()
      .filter(p => p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto))
      .slice(0, 6);
  }

  // Atajo: agrega todos los productos que están en o debajo de su stock mínimo
  agregarStockBajo() {
    this.productos()
      .filter(p => p.stock <= p.stockMinimo)
      .forEach(p => {
        if (!this.lineas.some(l => l.producto.id === p.id)) {
          const faltante = Math.max(p.stockMinimo * 2 - p.stock, 1);
          this.lineas.push({ producto: p, cantidad: faltante });
        }
      });
  }

  agregar(producto: Producto) {
    const linea = this.lineas.find(l => l.producto.id === producto.id);
    if (linea) {
      linea.cantidad++;
    } else {
      this.lineas.push({ producto, cantidad: 1 });
    }
    this.busqueda = '';
  }

  quitar(linea: LineaPedido) {
    this.lineas = this.lineas.filter(l => l !== linea);
  }

  get totalPedido() {
    return this.lineas.reduce((suma, l) => suma + l.producto.precioCompra * l.cantidad, 0);
  }

  guardar() {
    if (this.proveedor.trim() === '' || this.lineas.length === 0) {
      this.mensajeError.set('Escribe el proveedor y agrega al menos un producto.');
      return;
    }
    if (this.lineas.some(l => !l.cantidad || l.cantidad < 1)) {
      this.mensajeError.set('Las cantidades deben ser mayores a cero.');
      return;
    }

    this.guardando.set(true);
    const pedido = {
      proveedor: this.proveedor,
      detalles: this.lineas.map(l => ({ productoId: l.producto.id, cantidad: l.cantidad }))
    };

    this.pedidoService.registrar(pedido).subscribe({
      next: () => {
        this.mostrarFormulario = false;
        this.guardando.set(false);
        this.filtroEstado = 'PENDIENTE';
        this.listar();
      },
      error: err => {
        this.mensajeError.set(mensajeDeError(err, 'No se pudo registrar el pedido.'));
        this.guardando.set(false);
      }
    });
  }
}
