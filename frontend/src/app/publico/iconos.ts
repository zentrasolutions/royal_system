// Ícono de Bootstrap Icons según el nombre de la categoría
export function iconoCategoria(nombre: string) {
  const texto = nombre.toLowerCase();
  if (texto.includes('anillo')) return 'bi-circle';
  if (texto.includes('collar') || texto.includes('cadena')) return 'bi-suit-heart';
  if (texto.includes('arete')) return 'bi-droplet';
  if (texto.includes('pulsera') || texto.includes('esclava')) return 'bi-infinity';
  if (texto.includes('reloj')) return 'bi-watch';
  return 'bi-tag';
}
