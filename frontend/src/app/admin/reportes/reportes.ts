import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReporteService } from '../../core/services/reporte.service';
import { VentaService } from '../../core/services/venta.service';
import { ProductoService } from '../../core/services/producto.service';
import { Reporte } from '../../models/reporte';
import { Venta } from '../../models/venta';
import { Producto } from '../../models/producto';
import { hoy, inicioDeMes } from '../../core/utils/fechas';
import { mensajeDeError } from '../../core/utils/errores';

interface ProductoVendido {
  nombre: string;
  cantidad: number;
  total: number;
}

@Component({
  imports: [FormsModule, CurrencyPipe, DatePipe, DecimalPipe],
  selector: 'app-reportes',
  styleUrl: './reportes.css',
  templateUrl: './reportes.html',
})
export class Reportes implements OnInit {
  private reporteService = inject(ReporteService);
  private ventaService = inject(VentaService);
  private productoService = inject(ProductoService);

  pestana = 'ventas';
  desde = inicioDeMes();
  hasta = hoy();

  reporte = signal<Reporte | null>(null);
  ventas = signal<Venta[]>([]);
  productos = signal<Producto[]>([]);
  mensajeError = signal('');

  ngOnInit() {
    this.consultar();
    this.ventaService.listar().subscribe(data => this.ventas.set(data));
    this.productoService.listar().subscribe(data => this.productos.set(data.filter(p => p.activo)));
  }

  // GET /api/reportes/resumen?desde=...&hasta=...
  consultar() {
    this.mensajeError.set('');
    this.reporteService.resumen(this.desde, this.hasta).subscribe({
      next: data => this.reporte.set(data),
      error: err => this.mensajeError.set(mensajeDeError(err, 'No se pudo generar el reporte.'))
    });
  }

  get ticketPromedio() {
    const r = this.reporte();
    return r && r.cantidadVentas > 0 ? r.totalVentas / r.cantidadVentas : 0;
  }

  get maximoDia() {
    return Math.max(...(this.reporte()?.ventasPorDia.map(d => d.total) ?? []), 1);
  }

  // Se calcula con las ventas del mismo rango de fechas
  get masVendidos(): ProductoVendido[] {
    const resumen = new Map<string, ProductoVendido>();
    const ventasDelRango = this.ventas().filter(v => {
      const dia = v.fecha.substring(0, 10);
      return dia >= this.desde && dia <= this.hasta;
    });

    for (const venta of ventasDelRango) {
      for (const d of venta.detalles) {
        const actual = resumen.get(d.producto) ?? { nombre: d.producto, cantidad: 0, total: 0 };
        actual.cantidad += d.cantidad;
        actual.total += d.subtotal;
        resumen.set(d.producto, actual);
      }
    }
    return [...resumen.values()].sort((a, b) => b.cantidad - a.cantidad).slice(0, 10);
  }

  get maximoVendido() {
    return Math.max(...this.masVendidos.map(p => p.cantidad), 1);
  }

  get unidadesInventario() {
    return this.productos().reduce((suma, p) => suma + p.stock, 0);
  }

  get costoInventario() {
    return this.productos().reduce((suma, p) => suma + p.precioCompra * p.stock, 0);
  }

  get valorVentaInventario() {
    return this.productos().reduce((suma, p) => suma + p.precioVenta * p.stock, 0);
  }

  // Descarga un archivo CSV que se puede abrir en Excel
  exportarExcel() {
    const filas: string[] = [];
    let nombre = '';

    if (this.pestana === 'ventas') {
      nombre = 'ventas_' + this.desde + '_' + this.hasta;
      filas.push('Fecha;Cantidad de ventas;Total');
      this.reporte()?.ventasPorDia.forEach(d => filas.push([d.fecha, d.cantidadVentas, d.total].join(';')));
      filas.push(['Total', this.reporte()?.cantidadVentas, this.reporte()?.totalVentas].join(';'));
    } else if (this.pestana === 'vendidos') {
      nombre = 'mas_vendidos_' + this.desde + '_' + this.hasta;
      filas.push('Producto;Unidades vendidas;Total vendido');
      this.masVendidos.forEach(p => filas.push([p.nombre, p.cantidad, p.total].join(';')));
    } else {
      nombre = 'inventario_valorizado';
      filas.push('Código;Producto;Categoría;Stock;Precio compra;Precio venta;Costo total;Valor de venta');
      this.productos().forEach(p => {
        filas.push([p.codigo, p.nombre, p.categoria, p.stock, p.precioCompra, p.precioVenta,
          p.precioCompra * p.stock, p.precioVenta * p.stock].join(';'));
      });
    }

    // ﻿ permite que Excel lea bien las tildes
    const archivo = new Blob(['﻿' + filas.join('\n')], { type: 'text/csv;charset=utf-8' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = nombre + '.csv';
    enlace.click();
  }

  imprimir() {
    window.print();
  }
}
