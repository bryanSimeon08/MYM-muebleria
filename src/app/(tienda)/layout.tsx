import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/footer";

/** Páginas de la tienda: mismo encabezado y pie que la portada. */
export default function TiendaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-gradient-to-b from-secondary/30 via-background to-background">{children}</main>
      <SiteFooter />
    </>
  );
}
