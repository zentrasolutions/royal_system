import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductoService } from '../../core/services/producto.service';
import { CategoriaService } from '../../core/services/categoria.service';
import { ProductoCatalogo } from '../../models/producto';
import { Categoria } from '../../models/categoria';
import { iconoCategoria } from '../iconos';

@Component({
  imports: [RouterLink, CurrencyPipe],
  selector: 'app-inicio',
  styleUrl: './inicio.css',
  templateUrl: './inicio.html',
})
export class Inicio implements OnInit {
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);

  novedades = signal<ProductoCatalogo[]>([]);
  categorias = signal<Categoria[]>([]);
  cargando = signal(true);
  iconoCategoria = iconoCategoria;

  ngOnInit() {
    this.productoService.listarCatalogo().subscribe({
      next: data => {
        // Se muestran los productos disponibles, los últimos registrados primero
        const disponibles = data.filter(p => p.disponible).sort((a, b) => b.id - a.id);
        this.novedades.set(disponibles.slice(0, 8));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });

    this.categoriaService.listarPublicas().subscribe(data => this.categorias.set(data));
  }
}
