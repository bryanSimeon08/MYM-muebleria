import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { ProductForm } from "../product-form";
import { imagenesDisponibles } from "../imagenes";

export default async function NuevoProductoPage() {
  const [categorias, imagenes] = await Promise.all([
    db.categoria.findMany({ orderBy: { orden: "asc" }, select: { id: true, nombre: true } }),
    imagenesDisponibles(),
  ]);
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/productos" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Productos
      </Link>
      <h1 className="mt-2 mb-5 text-2xl font-bold">Nuevo producto</h1>
      <ProductForm producto={null} categorias={categorias} imagenesDisponibles={imagenes} />
    </div>
  );
}
