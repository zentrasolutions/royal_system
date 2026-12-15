import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../models/usuario';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/usuarios';

  listar() {
    return this.http.get<Usuario[]>(this.url);
  }

  registrar(usuario: Usuario) {
    return this.http.post<Usuario>(this.url, usuario);
  }

  actualizar(id: number, usuario: Usuario) {
    return this.http.put<Usuario>(this.url + '/' + id, usuario);
  }

  desactivar(id: number) {
    return this.http.delete(this.url + '/' + id);
  }
}
