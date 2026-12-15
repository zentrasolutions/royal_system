export interface VentaDia {
  fecha: string;
  cantidadVentas: number;
  total: number;
}

export interface Reporte {
  desde: string;
  hasta: string;
  cantidadVentas: number;
  totalVentas: number;
  productosConStockBajo: number;
  ventasPorDia: VentaDia[];
}
