import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductoService } from '../../core/services/producto.service';
import { ProductoCatalogo } from '../../models/producto';
import { environment } from '../../../environments/environment';
import { iconoCategoria } from '../iconos';

@Component({
  imports: [RouterLink, CurrencyPipe],
  selector: 'app-detalle-producto',
  styleUrl: './detalle-producto.css',
  templateUrl: './detalle-producto.html',
})
export class DetalleProducto implements OnInit {
  private route = inject(ActivatedRoute);
  private productoService = inject(ProductoService);

  producto = signal<ProductoCatalogo | null>(null);
  relacionados = signal<ProductoCatalogo[]>([]);
  cargando = signal(true);
  iconoCategoria = iconoCategoria;

  ngOnInit() {
    // Se vuelve a cargar si el usuario abre un producto relacionado
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      this.cargar(id);
    });
  }

  // El backend no tiene un endpoint público por id, así que se busca dentro del catálogo
  cargar(id: number) {
    this.cargando.set(true);
    this.productoService.listarCatalogo().subscribe({
      next: data => {
        const encontrado = data.find(p => p.id === id) ?? null;
        this.producto.set(encontrado);
        if (encontrado) {
          const mismaCategoria = data.filter(p => p.categoriaId === encontrado.categoriaId && p.id !== id);
          this.relacionados.set(mismaCategoria.slice(0, 4));
        }
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  linkWhatsapp() {
    const p = this.producto();
    const texto = 'Hola, me interesa el producto ' + p?.nombre + ' (código ' + p?.codigo + '). ¿Está disponible?';
    return 'https://wa.me/' + environment.whatsapp + '?text=' + encodeURIComponent(texto);
  }
}
