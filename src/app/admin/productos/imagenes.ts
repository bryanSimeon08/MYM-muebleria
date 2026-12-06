import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";

const EXCLUIR = /^(logo|aliado-|utp-|flyer|entrevista-)/;

/** Fotos de productos disponibles en public/images (sin logos ni aliados). */
export async function imagenesDisponibles() {
  const dir = path.join(process.cwd(), "public", "images");
  const files = await readdir(dir).catch(() => [] as string[]);
  return files
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !EXCLUIR.test(f))
    .sort()
    .map((f) => `/images/${f}`);
}
