"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/auth/dal";

export type AuthState = {
  error?: string;
  fieldErrors?: Partial<Record<"nombre" | "email" | "password" | "telefono", string>>;
  values?: { nombre?: string; email?: string; telefono?: string };
} | undefined;

/** Solo se permite volver a rutas internas (evita redirecciones abiertas). */
function safeNext(value: FormDataEntryValue | null, fallback: string) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Ingresa un correo válido."),
  password: z.string().min(1, "Ingresa tu contraseña."),
});

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  const values = { email: String(formData.get("email") ?? "") };
  if (!parsed.success) {
    const f = z.flattenError(parsed.error).fieldErrors;
    return { fieldErrors: { email: f.email?.[0], password: f.password?.[0] }, values };
  }

  const user = await db.usuario.findUnique({ where: { email: parsed.data.email } });
  // Mismo mensaje si el correo no existe o la contraseña no coincide, para no
  // revelar qué correos están registrados.
  const ok = user && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!user || !ok) {
    return { error: "Correo o contraseña incorrectos.", values };
  }

  await createSession({ userId: user.id, nombre: user.nombre, rol: user.rol });
  const fallback = user.rol === "ADMIN" ? "/admin" : "/cuenta";
  redirect(safeNext(formData.get("next"), fallback));
}

const registerSchema = z.object({
  nombre: z.string().trim().min(3, "Escribe tu nombre completo.").max(80),
  email: z.string().trim().toLowerCase().email("Ingresa un correo válido."),
  telefono: z
    .string()
    .trim()
    .regex(/^9\d{8}$/, "Ingresa un celular de 9 dígitos que empiece con 9.")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .regex(/[A-Za-z]/, "La contraseña debe tener al menos una letra.")
    .regex(/\d/, "La contraseña debe tener al menos un número."),
});

export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = {
    nombre: formData.get("nombre"),
    email: formData.get("email"),
    telefono: formData.get("telefono") ?? "",
    password: formData.get("password"),
  };
  const values = {
    nombre: String(raw.nombre ?? ""),
    email: String(raw.email ?? ""),
    telefono: String(raw.telefono ?? ""),
  };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    const f = z.flattenError(parsed.error).fieldErrors;
    return {
      fieldErrors: {
        nombre: f.nombre?.[0],
        email: f.email?.[0],
        telefono: f.telefono?.[0],
        password: f.password?.[0],
      },
      values,
    };
  }

  const exists = await db.usuario.findUnique({ where: { email: parsed.data.email } });
  if (exists) {
    return { fieldErrors: { email: "Ya existe una cuenta con este correo. Inicia sesión." }, values };
  }

  const user = await db.usuario.create({
    data: {
      nombre: parsed.data.nombre,
      email: parsed.data.email,
      telefono: parsed.data.telefono || null,
      passwordHash: await bcrypt.hash(parsed.data.password, 10),
    },
  });

  await createSession({ userId: user.id, nombre: user.nombre, rol: user.rol });
  redirect(safeNext(formData.get("next"), "/cuenta"));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
