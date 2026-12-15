import { Detalle, DetalleRequest } from './detalle';

export interface Venta {
  id: number;
  fecha: string;
  total: number;
  clienteId: number | null;
  cliente: string | null;
  usuarioId: number;
  usuario: string;
  detalles: Detalle[];
}

export interface VentaRequest {
  clienteId: number | null;
  detalles: DetalleRequest[];
}
