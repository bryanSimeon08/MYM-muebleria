import Image from "next/image";
import Link from "next/link";
import { Plus, Eye, EyeOff, Star } from "lucide-react";
import { db } from "@/lib/db";
import { formatSoles } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { alternarProductoActivo } from "@/app/actions/admin";

export default async function AdminProductosPage() {
  const productos = await db.producto.findMany({
    orderBy: [{ categoria: { orden: "asc" } }, { nombre: "asc" }],
    include: { categoria: { select: { nombre: true } }, _count: { select: { detalles: true } } },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Productos</h1>
          <p className="text-sm text-muted-foreground">{productos.length} productos · los cambios se ven al instante en la tienda.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/admin/productos/nuevo" />}>
          <Plus className="size-4" /> Nuevo producto
        </Button>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Producto</th>
              <th className="px-4 py-2.5 font-medium">Categoría</th>
              <th className="px-4 py-2.5 text-right font-medium">Precio</th>
              <th className="px-4 py-2.5 text-center font-medium">Stock</th>
              <th className="px-4 py-2.5 text-center font-medium">Vendidos</th>
              <th className="px-4 py-2.5 font-medium">Estado</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className={`border-t ${p.activo ? "" : "opacity-60"}`}>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                      <Image src={p.imagenes[0] ?? "/images/logo.png"} alt="" fill sizes="40px" className="object-cover" />
                    </div>
                    <div>
                      <Link href={`/admin/productos/${p.id}`} className="font-medium hover:text-primary">{p.nombre}</Link>
                      {p.destacado && (
                        <span className="ml-1.5 inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-700">
                          <Star className="size-3 fill-current" /> Destacado
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{p.categoria.nombre}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">
                  {formatSoles(p.precio)}
                  {p.precioAnterior && <p className="text-xs text-muted-foreground line-through">{formatSoles(p.precioAnterior)}</p>}
                </td>
                <td className={`px-4 py-2.5 text-center tabular-nums ${p.stock === 0 ? "text-amber-700" : ""}`}>{p.stock === 0 ? "A pedido" : p.stock}</td>
                <td className="px-4 py-2.5 text-center tabular-nums text-muted-foreground">{p._count.detalles}</td>
                <td className="px-4 py-2.5">
                  <form action={alternarProductoActivo.bind(null, p.id)}>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-foreground/10 hover:bg-muted"
                      title={p.activo ? "Ocultar de la tienda" : "Mostrar en la tienda"}
                    >
                      {p.activo ? <Eye className="size-3.5 text-primary" /> : <EyeOff className="size-3.5" />}
                      {p.activo ? "Visible" : "Oculto"}
                    </button>
                  </form>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <Link href={`/admin/productos/${p.id}`} className="text-xs font-semibold text-primary hover:underline">Editar</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
