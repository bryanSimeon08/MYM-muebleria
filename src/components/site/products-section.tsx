import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Ruler, Wrench } from "lucide-react";
import { company } from "@/data/company";
import { Reveal } from "@/components/reactbits/Reveal";
import { Button } from "@/components/ui/button";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";

const SERVICIOS = [
  { ...company.services[0], icon: Ruler, image: "/images/armado-2.jpg", href: "/cotizar", cta: "Cotizar a medida" },
  { ...company.services[1], icon: Wrench, image: "/images/armado-1.jpg", href: "/tienda?categoria=servicios", cta: "Ver servicios" },
];

/** Portada: productos destacados (desde la BD) y servicios del taller. */
export function ProductsSection({ destacados }: { destacados: ProductCardData[] }) {
  return (
    <section id="productos" className="relative py-16">
      <div className="relative mx-auto max-w-6xl px-4">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">Tienda en línea</span>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Productos destacados</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Muebles en melamina fabricados en nuestro taller. Cómpralos en línea con tarjeta o Yape y recíbelos en casa.
              </p>
            </div>
            <Button variant="outline" nativeButton={false} render={<Link href="/tienda" />}>
              Ver toda la tienda <ArrowRight className="size-4" />
            </Button>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {destacados.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 0.06}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {SERVICIOS.map((s) => (
            <Reveal key={s.name}>
              <Link
                href={s.href}
                className="group relative flex min-h-48 overflow-hidden rounded-2xl ring-1 ring-foreground/10"
              >
                <Image src={s.image} alt={s.name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0f2a27]/90 via-[#0f2a27]/70 to-transparent" />
                <div className="relative flex max-w-xs flex-col justify-center gap-2 p-6 text-white">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary">
                    <s.icon className="size-5" />
                  </span>
                  <p className="text-lg font-bold">{s.name}</p>
                  <p className="text-sm text-white/80">{s.description}</p>
                  <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-[#bef264]">
                    {s.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
