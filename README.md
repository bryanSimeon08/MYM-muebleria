# M&M Mueblería – Tienda online

Tienda web de **M&M Mueblería y Taller en Melamine** (Quilmaná, Cañete, Lima): catálogo con precios, carrito, pago en línea, cotizaciones a medida y un panel para que el taller gestione pedidos, productos y clientes.

## Funcionalidades

**Tienda (clientes)**
- Portada con categorías y productos destacados leídos de la base de datos.
- Catálogo `/tienda` con filtro por categoría, búsqueda y orden por precio o nombre; ficha de producto con galería, medidas, material y tiempo de entrega.
- Carrito persistente (se guarda en el navegador) y checkout con delivery por distrito o recojo en el taller. El precio y el costo de envío se recalculan en el servidor.
- Pago con **Mercado Pago Checkout Pro** o con la **pasarela simulada** (tarjeta o Yape) cuando no hay credenciales.
- Registro e inicio de sesión con contraseña cifrada (bcrypt) y sesión en cookie firmada (JWT).
- "Mi cuenta": historial de pedidos con su estado de fabricación, reintento de pago y respuestas a las cotizaciones.
- Formulario "Cotizar" para muebles a medida, con salida a WhatsApp.

**Panel del taller (`/admin`, solo administradores)**
- Resumen con ventas confirmadas, ticket promedio, ventas por categoría y productos por agotarse.
- Pedidos: filtro por estado, cambio de estado (pagado → en fabricación → listo → entregado) y contacto por WhatsApp.
- Productos: crear, editar, ocultar de la tienda, precio de oferta y fotos.
- Cotizaciones: responder con presupuesto; el cliente lo ve en su cuenta.
- Clientes registrados con su número de pedidos.

## Tecnologías

Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · PostgreSQL · Prisma 7 · Zod · jose (JWT) · bcryptjs · Mercado Pago · GitHub Actions

## Ejecución local

Requisitos: Node.js 22 y PostgreSQL (instalado en Windows o con Docker).

```bash
npm install
cp .env.example .env.local        # revisar DATABASE_URL y generar AUTH_SECRET
```

**Base de datos**, elegir una opción (las dos primeras usan el puerto 5433 que ya trae `.env.example`):

- **Base propia del proyecto** (recomendada en Windows, no pide la contraseña de `postgres` ni Docker): con PostgreSQL instalado, `npm run db:local:init` crea un clúster aparte en `%LOCALAPPDATA%\mym-muebleria\pgdata`. Después de reiniciar la PC se enciende con `npm run db:local:start` y se apaga con `npm run db:local:stop`.
- **Docker**: `npm run db:docker`.
- **Servicio de PostgreSQL instalado** (si conoces la contraseña de `postgres`): `psql -U postgres -h localhost -f prisma/crear-bd-local.sql` y cambiar el puerto de `DATABASE_URL` a 5432.

Luego crear las tablas, cargar los datos de demostración y arrancar:

```bash
npm run db:migrate                # aplica prisma/migrations
npm run db:seed                   # categorías, 23 productos, pedidos y cotizaciones de ejemplo
npm run dev                       # http://localhost:3000
```

Los usuarios de demostración (administrador y cliente) y sus contraseñas de prueba están en `.env.example`; el seed los crea con esos valores.

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilación y servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Tipos de rutas + TypeScript |
| `npm run db:migrate` | Crea/aplica migraciones en desarrollo |
| `npm run db:deploy` | Aplica migraciones en producción o CI |
| `npm run db:seed` | Carga datos de demostración (se puede repetir) |
| `npm run db:reset` | Borra la base y la vuelve a crear con el seed |
| `npm run db:studio` | Explorador visual de la base (Prisma Studio) |
| `npm run db:local:init` / `:start` / `:stop` | Base PostgreSQL propia del proyecto, sin Docker |

## Pagos

- **Sin `MP_ACCESS_TOKEN`** se usa la pasarela simulada. Tarjetas de prueba:
  `4111 1111 1111 1111` y `5555 5555 5555 4444` se aprueban; `4000 0000 0000 0002` se rechaza (cualquier fecha futura y CVV). Con Yape, el código `000000` se rechaza y cualquier otro de 6 dígitos se aprueba.
- **Con Mercado Pago**: crear una aplicación en el [panel de desarrolladores](https://www.mercadopago.com.pe/developers/panel), copiar el *Access Token de prueba* (`TEST-…`) en `MP_ACCESS_TOKEN` y pagar con las tarjetas de prueba de Mercado Pago. El retorno automático y el webhook (`/api/webhooks/mercadopago`) requieren que `APP_URL` sea una URL pública `https` (por ejemplo, un túnel o el despliegue); en local el resultado se confirma al volver a `/pago/resultado`.

## Estructura

```
prisma/              esquema, migraciones y seed
src/app/(tienda)/    tienda, carrito, checkout, pago, cuenta, cotizar, ingresar
src/app/admin/       panel del taller
src/app/actions/     Server Actions (auth, pedidos, cotizaciones, admin)
src/lib/             base de datos, sesión, pagos, envíos, catálogo
src/proxy.ts         protección de rutas privadas (/cuenta, /checkout, /admin)
```

## Flujo de trabajo

- `master`: versión estable publicada (etiquetas `v1.0.0`, `v2.0.0`).
- `develop`: integración de cambios.
- `feature/*`, `fix/*`, `docs/*`: ramas de trabajo, integradas a `develop` mediante Pull Request.
- Cada Pull Request pasa por CI: migraciones y seed en un PostgreSQL de prueba, ESLint, TypeScript y build.

Proyecto del curso Herramientas de Desarrollo – Universidad Tecnológica del Perú.
