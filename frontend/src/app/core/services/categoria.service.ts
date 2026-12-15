import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Categoria } from '../../models/categoria';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/categorias';

  // Solo categorías activas, para la tienda
  listarPublicas() {
    return this.http.get<Categoria[]>(environment.apiUrl + '/publico/categorias');
  }

  // Panel (solo ADMIN)
  listar() {
    return this.http.get<Categoria[]>(this.url);
  }

  registrar(categoria: Categoria) {
    return this.http.post<Categoria>(this.url, categoria);
  }

  actualizar(id: number, categoria: Categoria) {
    return this.http.put<Categoria>(this.url + '/' + id, categoria);
  }

  eliminar(id: number) {
    return this.http.delete(this.url + '/' + id);
  }
}
