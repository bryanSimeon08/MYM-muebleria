"use client";

import { ErrorView } from "@/components/site/error-view";

/** Dentro de la tienda: conserva el encabezado y el pie del layout. */
export default function TiendaError(props: { error: Error & { digest?: string }; retry: () => void }) {
  return <ErrorView {...props} />;
}
