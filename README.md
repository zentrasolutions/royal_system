# Royal Gold (frontend + backend)

```
frontend/   Angular (tienda + panel admin)
backend/    Spring Boot (API /api/**)
api/        Función de Vercel que reenvía /api/* al backend
vercel.json Configuración de Vercel
```

## Cómo desplegar

Vercel solo ejecuta Node/estáticos, **no Java**. Por eso son dos piezas:

### 1) Base de datos + Backend (Render, Railway o similar)
1. Crea una base **PostgreSQL** (Neon, Supabase, Render, Railway...).
2. Crea un servicio web con **Docker** apuntando a la carpeta `backend/` (usa `backend/Dockerfile`).
3. Variables de entorno del backend:

| Variable | Valor |
|---|---|
| `DB_URL` | `jdbc:postgresql://HOST:5432/NOMBRE_BD?sslmode=require` |
| `DB_USERNAME` / `DB_PASSWORD` | usuario y clave de la BD |
| `JWT_SECRET` | texto aleatorio de 32+ caracteres |
| `ADMIN_NOMBRE` / `ADMIN_CORREO` / `ADMIN_CONTRASENA` | tu admin (clave de 8+ caracteres) |
| `CORS_ALLOWED_ORIGIN` | `https://TU-APP.vercel.app` |

Al arrancar crea las tablas, el admin y los 5 productos reales (una sola vez).

### 2) Frontend en Vercel
1. Sube esta carpeta completa a GitHub e impórtala en Vercel (Root Directory = raíz del repo).
2. Variable de entorno: `BACKEND_URL` = URL del backend (ej. `https://royalgold.onrender.com`, sin `/` final).
3. Deploy. El build ya está configurado en `vercel.json`.

## Desarrollo local
- Backend: `cd backend && ./mvnw spring-boot:run` (usa tu SQL Server local o define `DB_URL`).
- Frontend: `cd frontend && npm install && npm start` (redirige /api a localhost:8080).

## Pendientes tuyos
- `frontend/src/environments/environment.ts`: pon el WhatsApp real.
- Admin > Productos: pon el precio de compra y el stock real de cada pulsera.
- Cambia `ADMIN_CONTRASENA` (no uses admin123 en producción).
