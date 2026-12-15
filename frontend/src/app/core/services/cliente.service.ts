import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Cliente } from '../../models/cliente';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/clientes';

  listar() {
    return this.http.get<Cliente[]>(this.url);
  }

  registrar(cliente: Cliente) {
    return this.http.post<Cliente>(this.url, cliente);
  }

  actualizar(id: number, cliente: Cliente) {
    return this.http.put<Cliente>(this.url + '/' + id, cliente);
  }

  eliminar(id: number) {
    return this.http.delete(this.url + '/' + id);
  }
}
