import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { VentaService } from '../../core/services/venta.service';
import { ProductoService } from '../../core/services/producto.service';
import { PedidoService } from '../../core/services/pedido.service';
import { AuthService } from '../../core/services/auth.service';
import { Venta } from '../../models/venta';
import { Producto } from '../../models/producto';
import { hoy } from '../../core/utils/fechas';

@Component({
  imports: [RouterLink, CurrencyPipe, DatePipe],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  private ventaService = inject(VentaService);
  private productoService = inject(ProductoService);
  private pedidoService = inject(PedidoService);
  authService = inject(AuthService);

  ventas = signal<Venta[]>([]);
  stockBajo = signal<Producto[]>([]);
  pedidosPendientes = signal(0);

  // Se usan endpoints que ADMIN y EMPLEADO pueden consultar
  ngOnInit() {
    this.ventaService.listar().subscribe(data => this.ventas.set(data));

    this.productoService.listarActivos().subscribe(data => {
      this.stockBajo.set(data.filter(p => p.stock <= p.stockMinimo));
    });

    this.pedidoService.listar().subscribe(data => {
      this.pedidosPendientes.set(data.filter(p => p.estado === 'PENDIENTE').length);
    });
  }

  get ventasDeHoy() {
    return this.ventas().filter(v => v.fecha.startsWith(hoy()));
  }

  get totalHoy() {
    return this.ventasDeHoy.reduce((suma, v) => suma + v.total, 0);
  }

  get totalMes() {
    const mes = hoy().substring(0, 7); // yyyy-MM
    return this.ventas()
      .filter(v => v.fecha.startsWith(mes))
      .reduce((suma, v) => suma + v.total, 0);
  }

  get ultimasVentas() {
    return this.ventas().slice(0, 5);
  }
}
