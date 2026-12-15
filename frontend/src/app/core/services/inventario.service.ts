import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AjusteRequest, Movimiento } from '../../models/movimiento';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/inventario';

  listarMovimientos() {
    return this.http.get<Movimiento[]>(this.url + '/movimientos');
  }

  ajustar(ajuste: AjusteRequest) {
    return this.http.post<Movimiento>(this.url + '/ajustes', ajuste);
  }
}
