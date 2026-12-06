import { getCurrentUser } from "@/lib/auth/dal";
import { Navbar } from "@/components/site/navbar";

/**
 * Lee el usuario en el servidor y se lo pasa al navbar (componente cliente).
 * Se consulta la BD y no solo la cookie, para no mostrar como conectado a un
 * usuario que ya fue borrado.
 */
export async function SiteHeader() {
  const user = await getCurrentUser();
  return <Navbar user={user ? { nombre: user.nombre, rol: user.rol } : null} />;
}
