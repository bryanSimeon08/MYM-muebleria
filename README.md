# M&M Mueblería – Catálogo web oficial

Sitio web de **M&M Mueblería y Taller en Melamine** (Quilmaná, Cañete, Lima): catálogo de muebles en melamina por categorías y canal de cotización por WhatsApp.

## Funcionalidades

- Portada con llamado a la acción "Cotiza por WhatsApp".
- Categorías de productos: roperos, camas, reposteros, closets, cocina y comedor.
- Sección "Nosotros" con historia, misión, visión y video de la empresa.
- Clientes, testimonios y aliados (Pelikano, Paneles Andinos, Melamina Vesto, Tableros Hispanos).
- Diálogos de inicio de sesión y registro (interfaz; conexión con Supabase en desarrollo).

## Tecnologías

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Supabase

## Ejecución local

```bash
npm install
cp .env.local.example .env.local   # completar credenciales de Supabase
npm run dev                        # http://localhost:3000
```

## Flujo de trabajo

- `master`: versión estable publicada.
- `develop`: integración de cambios.
- `feature/*`: nuevas funcionalidades, integradas a `develop` mediante Pull Request.

Proyecto del curso Herramientas de Desarrollo – Universidad Tecnológica del Perú.
