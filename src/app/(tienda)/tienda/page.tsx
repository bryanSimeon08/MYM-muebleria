import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PackageSearch, Ruler, Truck, ShieldCheck, CreditCard } from "lucide-react";
import { listarCategorias, listarProductos, ORDENES, type Orden } from "@/lib/catalogo";
import { ProductCard } from "@/components/shop/product-card";
import { CatalogFilters } from "@/components/shop/catalog-filters";
import { CategoryIcon } from "@/components/shop/category-icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tienda | M&M Mueblería",
  description: "Compra en línea roperos, camas, reposteros, closets y cocinas en melamina. Pago con tarjeta o Yape y delivery en Cañete.",
};

const BENEFICIOS = [
  { icon: Truck, text: "Delivery en Cañete y Lima" },
  { icon: CreditCard, text: "Tarjeta, Yape o Mercado Pago" },
  { icon: ShieldCheck, text: "Garantía de 1 año del taller" },
];

export default async function TiendaPage({ searchParams }: PageProps<"/tienda">) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const categoria = one(sp.categoria);
  const q = one(sp.q);
  const ordenRaw = one(sp.orden);
  const orden: Orden = ordenRaw && ordenRaw in ORDENES ? (ordenRaw as Orden) : "destacados";

  const [categorias, productos] = await Promise.all([
    listarCategorias(),
    listarProductos({ categoria, q, orden }),
  ]);
  const actual = categorias.find((c) => c.slug === categoria);
  const total = categorias.reduce((n, c) => n + c._count.productos, 0);

  const href = (slug?: string) => {
    const p = new URLSearchParams();
    if (slug) p.set("categoria", slug);
    if (q) p.set("q", q);
    if (orden !== "destacados") p.set("orden", orden);
    const s = p.toString();
    return s ? `/tienda?${s}` : "/tienda";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">Tienda en línea</span>
        <h1 className="text-3xl font-bold sm:text-4xl">{actual ? actual.nombre : "Todos los productos"}</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          {actual
            ? actual.descripcion
            : "Muebles en melamina fabricados en nuestro taller de Quilmaná. Compra en línea los modelos de línea o solicita un diseño a tu medida."}
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
          {BENEFICIOS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5">
              <Icon className="size-3.5 text-primary" /> {text}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside aria-label="Categorías">
          <nav className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            <Link
              href={href()}
              className={cn(
                "flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                !actual ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-foreground/10 hover:bg-muted lg:bg-transparent lg:ring-0",
              )}
            >
              <span className="flex items-center gap-2">
                <CategoryIcon icono="all" className="size-4" /> Todo
              </span>
              <span className="text-xs opacity-70">{total}</span>
            </Link>
            {categorias.map((c) => (
              <Link
                key={c.id}
                href={href(c.slug)}
                className={cn(
                  "flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  actual?.id === c.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-card ring-1 ring-foreground/10 hover:bg-muted lg:bg-transparent lg:ring-0",
                )}
              >
                <span className="flex items-center gap-2">
                  <CategoryIcon icono={c.icono} className="size-4" /> {c.nombre}
                </span>
                <span className="text-xs opacity-70">{c._count.productos}</span>
              </Link>
            ))}
          </nav>

          <div className="mt-6 hidden rounded-xl bg-gradient-to-br from-primary to-secondary-foreground p-4 text-primary-foreground lg:block">
            <Ruler className="size-5" />
            <p className="mt-2 text-sm font-semibold">¿No encuentras la medida?</p>
            <p className="mt-1 text-xs text-white/80">Fabricamos a la medida exacta de tu espacio.</p>
            <Button size="sm" variant="secondary" className="mt-3" nativeButton={false} render={<Link href="/cotizar" />}>
              Pedir cotización
            </Button>
          </div>
        </aside>

        <section aria-label="Productos" className="min-w-0">
          <Suspense>
            <CatalogFilters ordenes={Object.entries(ORDENES).map(([value, o]) => ({ value, label: o.label }))} />
          </Suspense>
          <p className="mt-4 text-xs text-muted-foreground" aria-live="polite">
            {productos.length} producto{productos.length === 1 ? "" : "s"}
            {q && (
              <>
                {" "}para «{q}»
              </>
            )}
          </p>

          {productos.length > 0 ? (
            <div className="mt-3 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {productos.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-14 text-center">
              <PackageSearch className="size-10 text-muted-foreground" />
              <p className="mt-3 font-semibold">No encontramos productos con esos filtros</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Prueba con otra palabra o categoría, o pídenos una cotización: lo fabricamos a tu medida.
              </p>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" nativeButton={false} render={<Link href="/tienda" />}>
                  Ver todo
                </Button>
                <Button nativeButton={false} render={<Link href="/cotizar" />}>
                  Cotizar a medida
                </Button>
              </div>
            </div>
          )}
          <p className="mt-8 text-xs text-muted-foreground">
            Precios referenciales en soles (S/), incluyen IGV. Los proyectos a medida se presupuestan tras la toma de medidas.
          </p>
        </section>
      </div>
    </div>
  );
}
