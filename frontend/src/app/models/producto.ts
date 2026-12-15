// Lo que devuelve /api/productos (panel)
export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  imagenUrl?: string;
  precioCompra: number;
  precioVenta: number;
  stock: number;
  stockMinimo: number;
  activo: boolean;
  categoriaId: number;
  categoria: string;
}

// Lo que se envía para registrar o actualizar
export interface ProductoRequest {
  codigo: string;
  nombre: string;
  descripcion: string;
  imagenUrl: string;
  precioCompra: number;
  precioVenta: number;
  stockMinimo: number;
  categoriaId: number;
  activo: boolean;
}

// Lo que devuelve /api/publico/productos (tienda)
export interface ProductoCatalogo {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  imagenUrl?: string;
  precioVenta: number;
  disponible: boolean;
  categoriaId: number;
  categoria: string;
}
