import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Reporte } from '../../models/reporte';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private http = inject(HttpClient);
  private url = environment.apiUrl + '/reportes';

  // Fechas en formato yyyy-MM-dd (solo ADMIN)
  resumen(desde: string, hasta: string) {
    return this.http.get<Reporte>(this.url + '/resumen', { params: { desde, hasta } });
  }
}
