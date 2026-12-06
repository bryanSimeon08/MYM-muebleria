"use client";

import { useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { Field, FormAlert } from "@/components/ui/field";
import { guardarProducto, type ProductoState } from "@/app/actions/admin";
import { submitWithoutReset } from "@/lib/submit-without-reset";

export type ProductoForm = {
  id: number;
  nombre: string;
  categoriaId: number;
  descripcion: string;
  precio: number;
  precioAnterior: number | null;
  stock: number;
  medidas: string;
  material: string;
  color: string;
  tiempoEntrega: string;
  imagenes: string[];
  destacado: boolean;
  activo: boolean;
};

type Props = {
  producto: ProductoForm | null;
  categorias: { id: number; nombre: string }[];
  imagenesDisponibles: string[];
};

export function ProductForm({ producto, categorias, imagenesDisponibles }: Props) {
  const action = guardarProducto.bind(null, producto?.id ?? null);
  const [state, formAction, pending] = useActionState<ProductoState, FormData>(action, undefined);
  const fe = state?.fieldErrors ?? {};
  const seleccionadas = new Set(producto?.imagenes ?? []);

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} className="flex flex-col gap-5" noValidate>
      {state?.error && <FormAlert>{state.error}</FormAlert>}

      <section className="grid gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:grid-cols-2">
        <Field id="nombre" label="Nombre" error={fe.nombre} className="sm:col-span-2">
          <Input id="nombre" name="nombre" defaultValue={producto?.nombre} aria-invalid={!!fe.nombre} />
        </Field>
        <Field id="categoriaId" label="Categoría" error={fe.categoriaId}>
          <NativeSelect id="categoriaId" name="categoriaId" defaultValue={producto?.categoriaId ?? categorias[0]?.id}>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field id="stock" label="Stock (0 = fabricación a pedido)" error={fe.stock}>
          <Input id="stock" name="stock" type="number" min={0} defaultValue={producto?.stock ?? 0} aria-invalid={!!fe.stock} />
        </Field>
        <Field id="precio" label="Precio (S/)" error={fe.precio}>
          <Input id="precio" name="precio" type="number" step="0.01" min={1} defaultValue={producto?.precio} aria-invalid={!!fe.precio} />
        </Field>
        <Field id="precioAnterior" label="Precio anterior (opcional, para mostrar oferta)" error={fe.precioAnterior}>
          <Input id="precioAnterior" name="precioAnterior" type="number" step="0.01" min={1} defaultValue={producto?.precioAnterior ?? ""} aria-invalid={!!fe.precioAnterior} />
        </Field>
        <Field id="descripcion" label="Descripción" error={fe.descripcion} className="sm:col-span-2">
          <Textarea id="descripcion" name="descripcion" rows={4} defaultValue={producto?.descripcion} aria-invalid={!!fe.descripcion} />
        </Field>
      </section>

      <section className="grid gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:grid-cols-2">
        <Field id="medidas" label="Medidas" error={fe.medidas}>
          <Input id="medidas" name="medidas" defaultValue={producto?.medidas} placeholder="180 × 200 × 50 cm" aria-invalid={!!fe.medidas} />
        </Field>
        <Field id="material" label="Material" error={fe.material}>
          <Input id="material" name="material" defaultValue={producto?.material ?? "Melamina de 18 mm con canto PVC de 2 mm"} aria-invalid={!!fe.material} />
        </Field>
        <Field id="color" label="Color" error={fe.color}>
          <Input id="color" name="color" defaultValue={producto?.color} aria-invalid={!!fe.color} />
        </Field>
        <Field id="tiempoEntrega" label="Tiempo de entrega" error={fe.tiempoEntrega}>
          <Input id="tiempoEntrega" name="tiempoEntrega" defaultValue={producto?.tiempoEntrega ?? "Fabricación a pedido: 7 a 10 días"} aria-invalid={!!fe.tiempoEntrega} />
        </Field>
        <div className="flex flex-wrap gap-6 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="destacado" defaultChecked={producto?.destacado} className="size-4 accent-[#0d9488]" />
            Destacado en la portada
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="activo" defaultChecked={producto?.activo ?? true} className="size-4 accent-[#0d9488]" />
            Visible en la tienda
          </label>
        </div>
      </section>

      <fieldset className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <legend className="sr-only">Imágenes</legend>
        <p className="text-sm font-semibold">Imágenes</p>
        <p className="text-xs text-muted-foreground">
          Marca las fotos del producto (la primera marcada será la portada). Para agregar fotos nuevas, súbelas a <code>public/images</code>.
        </p>
        {fe.imagenes && <p className="mt-2 text-xs text-destructive">{fe.imagenes}</p>}
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
          {imagenesDisponibles.map((src) => (
            <label key={src} className="group relative block aspect-square cursor-pointer overflow-hidden rounded-lg ring-1 ring-foreground/10 has-checked:ring-2 has-checked:ring-primary">
              <input type="checkbox" name="imagenes" value={src} defaultChecked={seleccionadas.has(src)} className="peer absolute top-1.5 left-1.5 z-10 size-4 accent-[#0d9488]" />
              <Image src={src} alt={src} fill sizes="120px" className="object-cover opacity-70 transition-opacity peer-checked:opacity-100 group-hover:opacity-100" />
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex gap-2">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {producto ? "Guardar cambios" : "Crear producto"}
        </Button>
        <Button size="lg" variant="ghost" nativeButton={false} render={<Link href="/admin/productos" />}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
