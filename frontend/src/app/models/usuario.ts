export interface Usuario {
  id?: number;
  nombre: string;
  correo: string;
  contrasena?: string | null;
  rol: string;
  activo: boolean;
}

export interface LoginRequest {
  correo: string;
  contrasena: string;
}

export interface LoginResponse {
  token: string;
  tipo: string;
  id: number;
  nombre: string;
  correo: string;
  rol: string;
}
