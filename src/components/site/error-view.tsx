"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCw, Home, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { company } from "@/data/company";

/** Pantalla amable para errores inesperados (por ejemplo, la base de datos apagada). */
export function ErrorView({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const wa = `https://wa.me/51${company.whatsapp[0].replace(/\s/g, "")}`;

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <p className="font-mono text-sm font-semibold text-primary">Error</p>
      <h1 className="mt-2 text-2xl font-bold">No pudimos cargar esta página</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Tuvimos un problema al conectarnos con la tienda. Vuelve a intentarlo en unos segundos; si sigue
        fallando, escríbenos por WhatsApp y te atendemos directamente.
      </p>
      {error.digest && <p className="mt-3 font-mono text-xs text-muted-foreground">Código: {error.digest}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button onClick={() => retry()}>
          <RotateCw className="size-4" /> Reintentar
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
          <Home className="size-4" /> Ir al inicio
        </Button>
        <Button variant="ghost" nativeButton={false} render={<a href={wa} target="_blank" rel="noopener noreferrer" />}>
          <MessageCircle className="size-4" /> WhatsApp
        </Button>
      </div>
    </div>
  );
}
