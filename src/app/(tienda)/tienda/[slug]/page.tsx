import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Ruler, Layers, Palette, Clock, Truck, MessageCircle, ShieldCheck, PackageCheck } from "lucide-react";
import { productoPorSlug, productosRelacionados } from "@/lib/catalogo";
import { ProductGallery } from "@/components/shop/product-gallery";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { ProductCard } from "@/components/shop/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatSoles } from "@/lib/format";
import { whatsappHref } from "@/lib/whatsapp";
import { ENVIO_GRATIS_DESDE } from "@/lib/envios";

export async function generateMetadata({ params }: PageProps<"/tienda/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await productoPorSlug(slug);
  return p
    ? { title: `${p.nombre} | M&M Mueblería`, description: p.descripcion.slice(0, 155) }
    : { title: "Producto no encontrado | M&M Mueblería" };
}

export default async function ProductoPage({ params }: PageProps<"/tienda/[slug]">) {
  const { slug } = await params;
  const p = await productoPorSlug(slug);
  if (!p) notFound();

  const precio = Number(p.precio);
  const anterior = p.precioAnterior ? Number(p.precioAnterior) : null;
  const relacionados = await productosRelacionados(p.categoriaId, p.id);
  const ficha = [
    { icon: Ruler, label: "Medidas", value: p.medidas },
    { icon: Layers, label: "Material", value: p.material },
    { icon: Palette, label: "Color", value: p.color },
    { icon: Clock, label: "Entrega", value: p.tiempoEntrega },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav aria-label="Ruta" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        <Link href="/tienda" className="hover:text-foreground">Tienda</Link>
        <ChevronRight className="size-3" />
        <Link href={`/tienda?categoria=${p.categoria.slug}`} className="hover:text-foreground">{p.categoria.nombre}</Link>
        <ChevronRight className="size-3" />
        <span className="text-foreground">{p.nombre}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery imagenes={p.imagenes} nombre={p.nombre} />

        <div className="flex flex-col gap-5">
          <div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{p.categoria.nombre}</Badge>
              {p.stock > 0 ? (
                <Badge className="gap-1"><PackageCheck className="size-3" /> En stock ({p.stock})</Badge>
              ) : (
                <Badge variant="outline">Fabricación a pedido</Badge>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{p.nombre}</h1>
            <div className="mt-3 flex items-end gap-3">
              <p className="font-heading text-3xl font-extrabold text-primary">{formatSoles(precio)}</p>
              {anterior && (
                <p className="pb-1 text-sm text-muted-foreground">
                  <span className="line-through">{formatSoles(anterior)}</span>{" "}
                  <span className="font-semibold text-[#4d7c0f]">Ahorras {formatSoles(anterior - precio)}</span>
                </p>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Precio referencial en soles, incluye IGV.</p>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">{p.descripcion}</p>

          <AddToCartButton item={{ productoId: p.id, slug: p.slug, nombre: p.nombre, precio, imagen: p.imagenes[0] }} />

          <Button
            variant="outline"
            size="lg"
            className="h-10 w-full sm:w-fit"
            nativeButton={false}
            render={
              <a
                href={whatsappHref(`Hola, me interesa el producto "${p.nombre}" (${formatSoles(precio)}) que vi en la web. ¿Lo pueden hacer en otra medida o color?`)}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            <MessageCircle className="size-4" /> Consultar por WhatsApp
          </Button>

          <dl className="grid gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:grid-cols-2">
            {ficha.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex gap-2.5">
                <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <dt className="text-xs font-semibold">{label}</dt>
                  <dd className="text-xs text-muted-foreground">{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex items-center gap-2">
              <Truck className="size-4 text-primary" /> Delivery en Cañete desde S/ 0 · gratis en compras desde {formatSoles(ENVIO_GRATIS_DESDE)}.
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" /> Garantía de 1 año por defectos de fabricación.
            </li>
          </ul>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold">También te puede interesar</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relacionados.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
