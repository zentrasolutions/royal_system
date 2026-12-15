import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Venta, VentaRequest } from '../../models/venta';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/ventas';

  listar() {
    return this.http.get<Venta[]>(this.url);
  }

  // El backend descuenta el stock y registra la salida en inventario
  registrar(venta: VentaRequest) {
    return this.http.post<Venta>(this.url, venta);
  }
}
