// Proxy de Vercel: reenvía /api/* al backend Spring Boot (variable BACKEND_URL).
const HOP = ['host', 'connection', 'content-length', 'transfer-encoding', 'x-forwarded-host', 'x-forwarded-for', 'x-forwarded-proto', 'x-vercel-id', 'x-vercel-forwarded-for', 'x-real-ip'];

async function handler(request) {
  const base = (process.env.BACKEND_URL || '').replace(/\/+$/, '');
  if (!base) {
    return new Response(JSON.stringify({ estado: 500, mensaje: 'Falta configurar BACKEND_URL en Vercel.' }), {
      status: 500, headers: { 'content-type': 'application/json' }
    });
  }
  const url = new URL(request.url);
  const destino = base + url.pathname + url.search;
  const headers = new Headers(request.headers);
  HOP.forEach(h => headers.delete(h));
  const init = { method: request.method, headers, redirect: 'manual' };
  if (!['GET', 'HEAD'].includes(request.method)) {
    init.body = await request.arrayBuffer();
  }
  try {
    const r = await fetch(destino, init);
    const salida = new Headers(r.headers);
    ['content-encoding', 'content-length', 'transfer-encoding', 'connection'].forEach(h => salida.delete(h));
    return new Response(r.body, { status: r.status, headers: salida });
  } catch (e) {
    return new Response(JSON.stringify({ estado: 502, mensaje: 'No se pudo conectar con el servidor.' }), {
      status: 502, headers: { 'content-type': 'application/json' }
    });
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
export const HEAD = handler;
