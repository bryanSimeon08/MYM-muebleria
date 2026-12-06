import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { ProductForm } from "../product-form";
import { imagenesDisponibles } from "../imagenes";

export default async function EditarProductoPage({ params }: PageProps<"/admin/productos/[id]">) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n)) notFound();
  const [p, categorias, imagenes] = await Promise.all([
    db.producto.findUnique({ where: { id: n } }),
    db.categoria.findMany({ orderBy: { orden: "asc" }, select: { id: true, nombre: true } }),
    imagenesDisponibles(),
  ]);
  if (!p) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/productos" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Productos
      </Link>
      <div className="mt-2 mb-5 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Editar: {p.nombre}</h1>
        {p.activo && (
          <Link href={`/tienda/${p.slug}`} target="_blank" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            Ver en la tienda <ExternalLink className="size-3.5" />
          </Link>
        )}
      </div>
      <ProductForm
        producto={{
          id: p.id,
          nombre: p.nombre,
          categoriaId: p.categoriaId,
          descripcion: p.descripcion,
          precio: Number(p.precio),
          precioAnterior: p.precioAnterior ? Number(p.precioAnterior) : null,
          stock: p.stock,
          medidas: p.medidas,
          material: p.material,
          color: p.color,
          tiempoEntrega: p.tiempoEntrega,
          imagenes: p.imagenes,
          destacado: p.destacado,
          activo: p.activo,
        }}
        categorias={categorias}
        imagenesDisponibles={[...new Set([...p.imagenes, ...imagenes])]}
      />
    </div>
  );
}
