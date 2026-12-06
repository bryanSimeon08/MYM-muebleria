# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [2.0.0] - 2026-12-05

La landing page pasa a ser una tienda online completa con base de datos, cuentas de usuario, pagos y panel de administración.

### Agregado
- Base de datos PostgreSQL con Prisma 7: usuarios, categorías, productos, pedidos, detalle de pedido, pagos y cotizaciones; migración inicial y seed con 23 productos reales, pedidos y cotizaciones de demostración.
- Tres formas de levantar la base: `npm run db:local:init` (clúster propio del proyecto, sin Docker ni la contraseña de `postgres`), `docker-compose.yml` y `prisma/crear-bd-local.sql` para el servicio instalado.
- Registro e inicio de sesión reales: contraseñas con bcrypt, sesión JWT en cookie `httpOnly`, roles cliente y administrador, y `proxy.ts` que protege `/cuenta`, `/checkout`, `/pago` y `/admin` (#5).
- Catálogo `/tienda` con filtros por categoría, búsqueda y orden; ficha de producto con galería y productos relacionados.
- Carrito persistente y checkout con delivery por distrito (costo de envío por zona, envío gratis desde S/ 1,500) o recojo en el taller.
- Pasarela de pago: Mercado Pago Checkout Pro (preferencia, retorno y webhook) y pasarela simulada con tarjeta (validación Luhn) o Yape cuando no hay credenciales.
- "Mi cuenta": pedidos con línea de tiempo de fabricación, reintento de pago, cancelación y respuestas a cotizaciones.
- Formulario de cotización a medida con resumen para WhatsApp (#6).
- Panel `/admin`: resumen de ventas, gestión de pedidos y estados, productos (crear, editar, ocultar, ofertas), cotizaciones y clientes.
- Páginas de error y 404 con la identidad de la tienda.
- CI: PostgreSQL de prueba en GitHub Actions con migraciones y seed antes de lint, tipos y build.

### Cambiado
- La navegación lleva a la tienda y a "Cotizar"; los diálogos de ingreso y registro usan las cuentas reales.
- Las categorías y los productos de la portada se leen de la base de datos.
- `.env.local.example` se reemplaza por `.env.example` con todas las variables documentadas.

### Eliminado
- Cliente de Supabase (`@supabase/ssr`, `@supabase/supabase-js`): la autenticación ahora usa la propia base PostgreSQL.

## [1.0.0] - 2026-10-23

### Agregado
- Landing page de M&M Mueblería y Taller en Melamine con portada, categorías, sección "Nosotros", productos, clientes, aliados y pie de página.
- Botón "Cotiza por WhatsApp" con mensaje prellenado.
- Video representativo de la empresa con botón de pantalla completa.
- Carrusel de testimonios y logos de aliados enlazados a su sitio web.
- Diálogos de inicio de sesión y registro (solo interfaz).
- Ícono de TikTok en el pie de página (PR #2).
- README con la descripción del proyecto (PR #3).

### Cambiado
- Fondo continuo entre secciones y tipografía Plus Jakarta Sans en títulos (PR #1).

### Corregido
- Conflicto de título en el README entre las ramas `feature/readme-proyecto` y `docs/titulo-readme`.
