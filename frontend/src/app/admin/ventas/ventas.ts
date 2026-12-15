import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VentaService } from '../../core/services/venta.service';
import { Venta } from '../../models/venta';

@Component({
  imports: [RouterLink, FormsModule, CurrencyPipe, DatePipe],
  selector: 'app-ventas',
  styleUrl: './ventas.css',
  templateUrl: './ventas.html',
})
export class Ventas implements OnInit {
  private ventaService = inject(VentaService);

  ventas = signal<Venta[]>([]);
  ventaSeleccionada: Venta | null = null;
  busqueda = '';
  fecha = '';

  ngOnInit() {
    this.ventaService.listar().subscribe(data => this.ventas.set(data));
  }

  get ventasFiltradas() {
    const texto = this.busqueda.toLowerCase();
    return this.ventas().filter(v => {
      const cliente = (v.cliente ?? 'cliente varios').toLowerCase();
      const coincideTexto = cliente.includes(texto) || String(v.id) === texto;
      const coincideFecha = this.fecha === '' || v.fecha.startsWith(this.fecha);
      return coincideTexto && coincideFecha;
    });
  }

  get totalFiltrado() {
    return this.ventasFiltradas.reduce((suma, v) => suma + v.total, 0);
  }

  cantidadProductos(venta: Venta) {
    return venta.detalles.reduce((suma, d) => suma + d.cantidad, 0);
  }

  imprimir() {
    window.print();
  }
}
