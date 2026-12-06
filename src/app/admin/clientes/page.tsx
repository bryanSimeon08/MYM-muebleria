import { db } from "@/lib/db";
import { formatFecha, formatSoles } from "@/lib/format";

export default async function AdminClientesPage() {
  const usuarios = await db.usuario.findMany({
    orderBy: { creadoEn: "desc" },
    select: {
      id: true,
      nombre: true,
      email: true,
      telefono: true,
      rol: true,
      creadoEn: true,
      pedidos: { where: { estado: { in: ["PAGADO", "EN_FABRICACION", "LISTO_ENTREGA", "ENTREGADO"] } }, select: { total: true } },
      _count: { select: { pedidos: true, cotizaciones: true } },
    },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold">Clientes</h1>
      <p className="text-sm text-muted-foreground">{usuarios.length} cuentas registradas. Las contraseñas se guardan cifradas con bcrypt.</p>
      <div className="mt-5 overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Nombre</th>
              <th className="px-4 py-2.5 font-medium">Contacto</th>
              <th className="px-4 py-2.5 font-medium">Rol</th>
              <th className="px-4 py-2.5 text-center font-medium">Pedidos</th>
              <th className="px-4 py-2.5 text-center font-medium">Cotizaciones</th>
              <th className="px-4 py-2.5 text-right font-medium">Comprado</th>
              <th className="px-4 py-2.5 font-medium">Registro</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-2.5 font-medium">{u.nombre}</td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  {u.email}
                  {u.telefono && <p className="text-xs">{u.telefono}</p>}
                </td>
                <td className="px-4 py-2.5">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${u.rol === "ADMIN" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {u.rol === "ADMIN" ? "Administrador" : "Cliente"}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-center tabular-nums">{u._count.pedidos}</td>
                <td className="px-4 py-2.5 text-center tabular-nums">{u._count.cotizaciones}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{formatSoles(u.pedidos.reduce((s, p) => s + Number(p.total), 0))}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{formatFecha(u.creadoEn)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
