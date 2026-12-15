// Línea de una venta o de un pedido (respuesta del backend)
export interface Detalle {
  productoId: number;
  producto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

// Línea que se envía al registrar una venta o un pedido
export interface DetalleRequest {
  productoId: number;
  cantidad: number;
}
