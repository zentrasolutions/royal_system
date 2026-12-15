import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductoService } from '../../core/services/producto.service';
import { CategoriaService } from '../../core/services/categoria.service';
import { ProductoCatalogo } from '../../models/producto';
import { Categoria } from '../../models/categoria';
import { iconoCategoria } from '../iconos';

@Component({
  imports: [RouterLink, FormsModule, CurrencyPipe],
  selector: 'app-catalogo',
  styleUrl: './catalogo.css',
  templateUrl: './catalogo.html',
})
export class Catalogo implements OnInit {
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);
  private route = inject(ActivatedRoute);

  productos = signal<ProductoCatalogo[]>([]);
  categorias = signal<Categoria[]>([]);
  cargando = signal(true);
  iconoCategoria = iconoCategoria;

  // Filtros
  busqueda = '';
  idCategoria = 0;
  precioMaximo: number | null = null;
  soloDisponibles = false;
  orden = 'nombre';

  ngOnInit() {
    const categoria = this.route.snapshot.queryParamMap.get('categoria');
    if (categoria) {
      this.idCategoria = Number(categoria);
    }

    this.categoriaService.listarPublicas().subscribe(data => this.categorias.set(data));

    this.productoService.listarCatalogo().subscribe({
      next: data => {
        this.productos.set(data);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  get productosFiltrados() {
    const texto = this.busqueda.toLowerCase();
    const lista = this.productos().filter(p => {
      const coincideTexto = p.nombre.toLowerCase().includes(texto);
      const coincideCategoria = this.idCategoria == 0 || p.categoriaId == this.idCategoria;
      const coincidePrecio = !this.precioMaximo || p.precioVenta <= this.precioMaximo;
      const coincideStock = !this.soloDisponibles || p.disponible;
      return coincideTexto && coincideCategoria && coincidePrecio && coincideStock;
    });

    if (this.orden === 'menor') {
      return lista.sort((a, b) => a.precioVenta - b.precioVenta);
    }
    if (this.orden === 'mayor') {
      return lista.sort((a, b) => b.precioVenta - a.precioVenta);
    }
    return lista.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }

  limpiarFiltros() {
    this.busqueda = '';
    this.idCategoria = 0;
    this.precioMaximo = null;
    this.soloDisponibles = false;
    this.orden = 'nombre';
  }
}
