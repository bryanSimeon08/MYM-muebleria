import Link from "next/link";
import { Home, Store, Ruler } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFoundView() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <p className="font-mono text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-2xl font-bold">No encontramos esta página</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Puede que el producto ya no esté disponible o que el enlace tenga un error. Revisa el catálogo o pídenos
        un mueble a tu medida.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button nativeButton={false} render={<Link href="/tienda" />}>
          <Store className="size-4" /> Ver la tienda
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/cotizar" />}>
          <Ruler className="size-4" /> Cotizar a medida
        </Button>
        <Button variant="ghost" nativeButton={false} render={<Link href="/" />}>
          <Home className="size-4" /> Ir al inicio
        </Button>
      </div>
    </div>
  );
}
