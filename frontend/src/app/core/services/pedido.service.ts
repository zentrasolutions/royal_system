import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Pedido, PedidoRequest } from '../../models/pedido';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/pedidos';

  listar() {
    return this.http.get<Pedido[]>(this.url);
  }

  registrar(pedido: PedidoRequest) {
    return this.http.post<Pedido>(this.url, pedido);
  }

  // Al recibirlo, el backend suma las cantidades al stock
  recibir(id: number) {
    return this.http.patch<Pedido>(this.url + '/' + id + '/recibir', {});
  }

  cancelar(id: number) {
    return this.http.patch<Pedido>(this.url + '/' + id + '/cancelar', {});
  }
}
