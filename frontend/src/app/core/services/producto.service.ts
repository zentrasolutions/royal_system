import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Producto, ProductoCatalogo, ProductoRequest } from '../../models/producto';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/productos';

  // Tienda pública (no requiere login)
  listarCatalogo() {
    return this.http.get<ProductoCatalogo[]>(environment.apiUrl + '/publico/productos');
  }

  // Todos los productos, incluso inactivos (solo ADMIN)
  listar() {
    return this.http.get<Producto[]>(this.url);
  }

  // Productos activos (ADMIN y EMPLEADO), se usa en ventas, pedidos e inventario
  listarActivos() {
    return this.http.get<Producto[]>(this.url + '/activos');
  }

  registrar(producto: ProductoRequest) {
    return this.http.post<Producto>(this.url, producto);
  }

  actualizar(id: number, producto: ProductoRequest) {
    return this.http.put<Producto>(this.url + '/' + id, producto);
  }

  // El backend no lo borra, lo marca como inactivo
  desactivar(id: number) {
    return this.http.delete(this.url + '/' + id);
  }
}
