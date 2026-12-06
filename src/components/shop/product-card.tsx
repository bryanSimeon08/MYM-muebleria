import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatSoles } from "@/lib/format";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";

export type ProductCardData = {
  id: number;
  slug: string;
  nombre: string;
  precio: number;
  precioAnterior: number | null;
  stock: number;
  imagen: string;
  categoria: string;
  tiempoEntrega: string;
};

export function ProductCard({ p }: { p: ProductCardData }) {
  const descuento = p.precioAnterior ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/tienda/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={p.imagen}
          alt={p.nombre}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {descuento > 0 && <Badge className="bg-[#84cc16] text-[#1a2e05]">-{descuento}%</Badge>}
          {p.stock > 0 ? (
            <Badge variant="secondary">En stock</Badge>
          ) : (
            <Badge variant="outline" className="bg-background/90">A pedido</Badge>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">{p.categoria}</p>
        <h3 className="text-sm leading-snug font-semibold">
          <Link href={`/tienda/${p.slug}`} className="hover:text-primary">
            {p.nombre}
          </Link>
        </h3>
        <p className="text-xs text-muted-foreground">{p.tiempoEntrega}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            {p.precioAnterior && (
              <p className="text-xs text-muted-foreground line-through">{formatSoles(p.precioAnterior)}</p>
            )}
            <p className="font-heading text-lg font-bold text-foreground">{formatSoles(p.precio)}</p>
          </div>
          <AddToCartButton
            compact
            item={{ productoId: p.id, slug: p.slug, nombre: p.nombre, precio: p.precio, imagen: p.imagen }}
          />
        </div>
      </div>
    </article>
  );
}
