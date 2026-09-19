import { company } from "@/data/company";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlaceholderImage } from "@/components/site/placeholder-image";
import { Reveal } from "@/components/reactbits/Reveal";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import Image from "next/image";
import {
  Shirt,
  BedDouble,
  Archive,
  DoorClosed,
  CookingPot,
  UtensilsCrossed,
  Ruler,
  Wrench,
  type LucideIcon,
} from "lucide-react";

// Fotos reales disponibles por nombre de producto. Lo que no tenga foto
// aún cae al placeholder.
const PRODUCT_IMAGES: Record<string, string> = {
  Roperos: "/images/ropero-1.png",
  "Camas y camarotes": "/images/cama-2.jpg",
  Reposteros: "/images/repostero-1.jpg",
  Closets: "/images/closet-4.jpg",
  "Muebles de cocina": "/images/cocina-3.jpg",
  "Armado e instalación": "/images/armado-1.jpg",
};

const PRODUCT_ICONS: Record<string, LucideIcon> = {
  Roperos: Shirt,
  "Camas y camarotes": BedDouble,
  Reposteros: Archive,
  Closets: DoorClosed,
  "Muebles de cocina": CookingPot,
  "Comedores y muebles de sala": UtensilsCrossed,
  "Cotización de proyectos a medida": Ruler,
  "Armado e instalación": Wrench,
};

export function ProductsSection() {
  const items = [
    ...company.products.map((p) => ({ ...p, kind: "Producto" as const })),
    ...company.services.map((s) => ({ ...s, kind: "Servicio" as const })),
  ];

  return (
    <section id="productos" className="relative overflow-hidden bg-gradient-to-b from-muted/50 to-background py-16">
      <div className="bg-dot-pattern pointer-events-none absolute inset-0 text-primary/[0.05]" />

      <div className="relative mx-auto max-w-6xl px-4">
        <Reveal>
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Catálogo
            </span>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Productos y servicios
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Fabricamos e instalamos muebles en melamina, y acompañamos cada
              proyecto desde la cotización hasta la entrega.
            </p>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => {
            const photo = PRODUCT_IMAGES[item.name];
            const Icon = PRODUCT_ICONS[item.name];
            return (
              <Reveal key={item.name} delay={(i % 3) * 0.08}>
                <SpotlightCard
                  className="rounded-xl p-0"
                  spotlightColor="rgba(13, 148, 136, 0.25)"
                >
                <Card className="group overflow-hidden py-0 border-t-4 border-t-transparent transition-all duration-300 hover:-translate-y-1 hover:border-t-primary hover:shadow-xl">
                  <div className="relative">
                    {photo ? (
                      <div className="relative aspect-video overflow-hidden border-b bg-muted">
                        <Image
                          src={photo}
                          alt={item.name}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : (
                      <PlaceholderImage
                        label={item.name}
                        className="aspect-video rounded-none border-0 border-b transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                    {Icon && (
                      <span className="absolute -bottom-4 left-4 flex size-9 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-md">
                        <Icon className="size-4" />
                      </span>
                    )}
                  </div>
                  <CardHeader className="pt-6">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base">{item.name}</CardTitle>
                      <Badge variant={item.kind === "Producto" ? "secondary" : "outline"}>
                        {item.kind}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-5">
                    <p className="text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
