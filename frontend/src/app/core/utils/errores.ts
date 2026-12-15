import { HttpErrorResponse } from '@angular/common/http';

// Saca el mensaje que envía el GlobalExceptionHandler del backend
export function mensajeDeError(error: HttpErrorResponse, porDefecto = 'Ocurrió un error.') {
  if (error.status === 0) {
    return 'No hay conexión con el servidor.';
  }
  if (error.error?.mensaje) {
    return error.error.mensaje;
  }
  // Errores de validación: { errores: { campo: mensaje } }
  if (error.error?.errores) {
    const [campo, mensaje] = Object.entries(error.error.errores)[0];
    return campo + ': ' + mensaje;
  }
  return porDefecto;
}
