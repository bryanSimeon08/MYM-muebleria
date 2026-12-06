import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/footer";
import { NotFoundView } from "@/components/site/not-found-view";

/** Rutas que no existen (fuera de la tienda): se arma con su propio encabezado y pie. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-secondary/30 via-background to-background">
        <NotFoundView />
      </main>
      <SiteFooter />
    </>
  );
}
