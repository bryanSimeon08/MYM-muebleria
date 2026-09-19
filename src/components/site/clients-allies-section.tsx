import { company } from "@/data/company";
import { Separator } from "@/components/ui/separator";
import { Reveal } from "@/components/reactbits/Reveal";
import { Users, Handshake, Clapperboard } from "lucide-react";
import LogoLoop from "@/components/reactbits/LogoLoop";

const clientVideos = [
  { src: "/videos/cliente-1.mp4", title: "Closet instalado" },
  { src: "/videos/cliente-2.mp4", title: "Cocina instalada" },
  { src: "/videos/cliente-3.mp4", title: "Repostero instalado" },
];

export function ClientsAlliesSection() {
  return (
    <section className="relative overflow-hidden py-16">
      <div className="brand-ribbon pointer-events-none absolute -right-24 top-0 h-64 w-96 bg-gradient-to-bl from-secondary to-primary/40 opacity-40" />

      <div className="relative mx-auto max-w-6xl px-4">
        <div>
          <Reveal>
            <div className="flex items-center gap-2 text-primary">
              <Users className="size-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Confían en nosotros
              </span>
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Clientes
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Quiénes confían en nosotros y qué adquieren con mayor frecuencia.
            </p>
          </Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {company.clients.map((c, i) => (
              <Reveal key={c.type} delay={i * 0.1}>
                <div className="h-full rounded-xl border bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10">
                  <p className="text-sm font-semibold text-primary">{c.type}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {c.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.15}>
            <div className="mt-10">
              <div className="flex items-center gap-2 text-primary">
                <Clapperboard className="size-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Trabajos entregados
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Proyectos reales instalados en casa de nuestros clientes.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {clientVideos.map((v, i) => (
                  <Reveal key={v.src} delay={i * 0.08}>
                    <div className="group overflow-hidden rounded-xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                      <video
                        src={v.src}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="aspect-[9/16] w-full bg-muted object-cover"
                      />
                      <p className="p-3 text-center text-xs font-medium text-muted-foreground">
                        {v.title}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        <Separator className="my-12" />

        <div>
          <Reveal>
            <div className="flex items-center gap-2 text-primary">
              <Handshake className="size-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Aliados
              </span>
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Proveedores y aliados
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Trabajamos con marcas reconocidas a nivel nacional.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="relative mt-6 w-full overflow-hidden">
              <LogoLoop
                logos={company.allies.map((a) => ({
                  src: a.logo,
                  alt: a.name,
                  title: a.name,
                }))}
                speed={70}
                direction="left"
                logoHeight={56}
                gap={64}
                fadeOut
                fadeOutColor="var(--card)"
                scaleOnHover
                pauseOnHover
                ariaLabel="Proveedores y aliados"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
