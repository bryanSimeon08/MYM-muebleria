import "server-only";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { ProductCardData } from "@/components/shop/product-card";

/** Consultas de lectura del catálogo público (solo productos activos). */

const conCategoria = { categoria: { select: { nombre: true, slug: true } } } as const;
type ProductoConCategoria = Prisma.ProductoGetPayload<{ include: typeof conCategoria }>;

export function toCard(p: ProductoConCategoria): ProductCardData {
  return {
    id: p.id,
    slug: p.slug,
    nombre: p.nombre,
    precio: Number(p.precio),
    precioAnterior: p.precioAnterior ? Number(p.precioAnterior) : null,
    stock: p.stock,
    imagen: p.imagenes[0] ?? "/images/logo.png",
    categoria: p.categoria.nombre,
    tiempoEntrega: p.tiempoEntrega,
  };
}

export const ORDENES = {
  destacados: { label: "Destacados", orderBy: [{ destacado: "desc" }, { id: "asc" }] },
  "precio-asc": { label: "Precio: menor a mayor", orderBy: [{ precio: "asc" }] },
  "precio-desc": { label: "Precio: mayor a menor", orderBy: [{ precio: "desc" }] },
  nombre: { label: "Nombre (A–Z)", orderBy: [{ nombre: "asc" }] },
} satisfies Record<string, { label: string; orderBy: Prisma.ProductoOrderByWithRelationInput[] }>;
export type Orden = keyof typeof ORDENES;

export async function listarCategorias() {
  return db.categoria.findMany({
    orderBy: { orden: "asc" },
    include: { _count: { select: { productos: { where: { activo: true } } } } },
  });
}

export async function listarProductos(f: { categoria?: string; q?: string; orden?: Orden; soloStock?: boolean }) {
  const q = f.q?.trim();
  const where: Prisma.ProductoWhereInput = {
    activo: true,
    ...(f.categoria && { categoria: { slug: f.categoria } }),
    ...(f.soloStock && { stock: { gt: 0 } }),
    ...(q && {
      OR: [
        { nombre: { contains: q, mode: "insensitive" } },
        { descripcion: { contains: q, mode: "insensitive" } },
        { color: { contains: q, mode: "insensitive" } },
      ],
    }),
  };
  const productos = await db.producto.findMany({
    where,
    include: conCategoria,
    orderBy: ORDENES[f.orden ?? "destacados"].orderBy,
  });
  return productos.map(toCard);
}

export async function productosDestacados(limit = 8) {
  const productos = await db.producto.findMany({
    where: { activo: true, destacado: true },
    include: conCategoria,
    orderBy: { id: "asc" },
    take: limit,
  });
  return productos.map(toCard);
}

export async function productoPorSlug(slug: string) {
  return db.producto.findFirst({ where: { slug, activo: true }, include: conCategoria });
}

export async function productosRelacionados(categoriaId: number, excluirId: number) {
  const productos = await db.producto.findMany({
    where: { activo: true, categoriaId, id: { not: excluirId } },
    include: conCategoria,
    take: 4,
  });
  return productos.map(toCard);
}
