// Convierte una fecha a texto yyyy-MM-dd (formato que usa el backend)
export function formatoFecha(fecha: Date) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return fecha.getFullYear() + '-' + mes + '-' + dia;
}

export function hoy() {
  return formatoFecha(new Date());
}

export function inicioDeMes() {
  const fecha = new Date();
  return formatoFecha(new Date(fecha.getFullYear(), fecha.getMonth(), 1));
}
