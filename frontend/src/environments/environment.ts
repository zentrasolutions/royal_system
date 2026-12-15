export const environment = {
  // En local, ng serve redirige /api a http://localhost:8080 (proxy.conf.json).
  // En Vercel, /api lo atiende la función api/[...path].js que reenvía al backend.
  apiUrl: '/api',
  // TODO: cambia por el WhatsApp real de la tienda (código de país + número, sin + ni espacios)
  whatsapp: '51987654321'
};
