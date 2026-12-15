export interface Movimiento {
  id: number;
  fecha: string;
  tipo: string; // ENTRADA, SALIDA o AJUSTE
  cantidad: number;
  motivo: string;
  productoId: number;
  producto: string;
  usuarioId: number;
  usuario: string;
}

// cambio positivo suma stock, negativo lo resta
export interface AjusteRequest {
  productoId: number;
  cambio: number;
  motivo: string;
}
