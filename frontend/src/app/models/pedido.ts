import { Detalle, DetalleRequest } from './detalle';

// Pedido de compra a un proveedor
export interface Pedido {
  id: number;
  fecha: string;
  proveedor: string;
  estado: string; // PENDIENTE, RECIBIDO o CANCELADO
  total: number;
  usuarioId: number;
  detalles: Detalle[];
}

export interface PedidoRequest {
  proveedor: string;
  detalles: DetalleRequest[];
}
