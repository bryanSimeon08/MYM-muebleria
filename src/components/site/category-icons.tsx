"use client";

import Link from "next/link";
import { Reveal } from "@/components/reactbits/Reveal";
import WarmTooltip, { WarmTooltipGroup } from "@/components/reactbits/WarmTooltip";
import { CategoryIcon } from "@/components/shop/category-icon";

type Categoria = { nombre: string; slug: string; icono: string; total: number };

/** Accesos rápidos a cada categoría de la tienda (datos desde la BD). */
export function CategoryIcons({ categorias }: { categorias: Categoria[] }) {
  return (
    <section className="relative" aria-label="Categorías">
      <div className="relative mx-auto grid max-w-6xl grid-cols-4 gap-3 px-4 py-8 sm:grid-cols-7 sm:gap-4">
        <WarmTooltipGroup delay={250} warmWindow={400}>
          {categorias.map((cat, i) => (
            <Reveal key={cat.slug} delay={i * 0.06}>
              <WarmTooltip
                content={`Ver ${cat.total} producto${cat.total === 1 ? "" : "s"}`}
                side="top"
                surfaceColor="#0d9488"
                inkColor="#ffffff"
                arrow
              >
                <Link
                  href={`/tienda?categoria=${cat.slug}`}
                  className="group flex flex-col items-center gap-2 rounded-lg p-2 text-center transition-transform duration-200 hover:-translate-y-1"
                >
                  <span className="flex size-14 items-center justify-center rounded-full bg-white text-primary shadow-md transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/40">
                    <CategoryIcon icono={cat.icono} className="size-6" />
                  </span>
                  <span className="text-xs font-semibold text-foreground">{cat.nombre}</span>
                </Link>
              </WarmTooltip>
            </Reveal>
          ))}
        </WarmTooltipGroup>
      </div>
    </section>
  );
}
