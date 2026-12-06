// Datos iniciales de la tienda: categorías, productos con fotos reales del
// taller, un administrador, un cliente de demostración y algunos pedidos y
// cotizaciones de ejemplo para que el panel no aparezca vacío.
// Se puede ejecutar varias veces: usa upsert por slug/email.
//   npm run db:seed
import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const categorias = [
  { nombre: "Roperos", slug: "roperos", icono: "shirt", imagen: "/images/ropero-1.png", descripcion: "Roperos en melamina de línea y a medida, con cajoneras, espejos y nichos." },
  { nombre: "Camas", slug: "camas", icono: "bed", imagen: "/images/cama-1.jpg", descripcion: "Camas, camarotes y camas con baúl para aprovechar cada espacio." },
  { nombre: "Reposteros", slug: "reposteros", icono: "archive", imagen: "/images/repostero-1.jpg", descripcion: "Reposteros para cocina y áreas de servicio, con vitrinas y tableros resistentes." },
  { nombre: "Closets", slug: "closets", icono: "door", imagen: "/images/closet-4.jpg", descripcion: "Closets corredizos, esquineros y con espejo, diseñados según tu espacio." },
  { nombre: "Cocina", slug: "cocina", icono: "kitchen", imagen: "/images/cocina-3.jpg", descripcion: "Cocinas integrales en L, en U y con isla, con melamina sellada contra la humedad." },
  { nombre: "Sala y comedor", slug: "sala-comedor", icono: "dining", imagen: "/images/cliente-3-thumb.jpg", descripcion: "Estantes, módulos y accesorios para la sala y el comedor." },
  { nombre: "Servicios", slug: "servicios", icono: "wrench", imagen: "/images/armado-1.jpg", descripcion: "Visita técnica, toma de medidas, armado e instalación a domicilio." },
];

type ProductoSeed = {
  categoria: string;
  nombre: string;
  slug: string;
  descripcion: string;
  precio: number;
  precioAnterior?: number;
  stock: number;
  medidas: string;
  material: string;
  color: string;
  tiempoEntrega: string;
  imagenes: string[];
  destacado?: boolean;
};

const MELAMINA = "Melamina de 18 mm con canto PVC de 2 mm";

const productos: ProductoSeed[] = [
  // --- Roperos ---
  { categoria: "roperos", nombre: "Ropero Nórdico 4 puertas con nicho", slug: "ropero-nordico-4-puertas", descripcion: "Ropero de cuatro puertas con nicho central para TV o adornos, maletero superior y cajonera de cuatro cajones con correderas telescópicas. Ideal para dormitorios principales.", precio: 1290, stock: 3, medidas: "180 × 200 × 50 cm (ancho × alto × fondo)", material: MELAMINA, color: "Gris ceniza", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/ropero-1.png"], destacado: true },
  { categoria: "roperos", nombre: "Ropero Nogal con espejos y cajonera", slug: "ropero-nogal-espejos", descripcion: "Ropero de tres cuerpos con dos espejos centrales, colgador amplio, repisas y cajonera inferior. Acabado nogal que combina con cualquier dormitorio.", precio: 980, precioAnterior: 1090, stock: 2, medidas: "120 × 190 × 50 cm", material: MELAMINA, color: "Nogal", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/ropero-2.png"], destacado: true },
  { categoria: "roperos", nombre: "Ropero Blanco Ártico 4 puertas", slug: "ropero-blanco-artico", descripcion: "Ropero de cuatro puertas con puerta vitrina, cuatro cajones y maletero. El blanco ilumina dormitorios pequeños.", precio: 1150, stock: 0, medidas: "160 × 200 × 50 cm", material: MELAMINA, color: "Blanco ártico", tiempoEntrega: "Fabricación a pedido: 7 a 10 días", imagenes: ["/images/ropero-3.png", "/images/cliente-1-thumb.jpg"] },
  { categoria: "roperos", nombre: "Ropero empotrado a medida", slug: "ropero-empotrado-medida", descripcion: "Ropero de piso a techo fabricado con las medidas exactas de tu pared. Incluye armado e instalación. El precio es por metro lineal de frente; te enviamos el presupuesto final tras la toma de medidas.", precio: 890, stock: 0, medidas: "Precio por metro lineal (altura hasta 2.40 m)", material: MELAMINA, color: "A elección (catálogo Pelikano)", tiempoEntrega: "Fabricación a pedido: 10 a 15 días", imagenes: ["/images/comedor-sala-1.jpg"] },

  // --- Camas ---
  { categoria: "camas", nombre: "Cama tapizada 2 plazas Azul Real", slug: "cama-tapizada-azul-real", descripcion: "Cama de dos plazas con cabecera alta tapizada en terciopelo y base reforzada. No incluye colchón.", precio: 1390, stock: 2, medidas: "Para colchón de 140 × 190 cm · cabecera de 140 cm de alto", material: "Estructura de melamina de 18 mm y tapiz de terciopelo", color: "Azul real", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/cama-1.jpg"], destacado: true },
  { categoria: "camas", nombre: "Cama capitoneada 1.5 plazas Rosa", slug: "cama-capitoneada-rosa", descripcion: "Cama de plaza y media con cabecera capitoneada, perfecta para dormitorios juveniles. No incluye colchón.", precio: 890, stock: 3, medidas: "Para colchón de 105 × 190 cm", material: "Estructura de melamina y tapiz de tela", color: "Rosa palo", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/cama-2.jpg"] },
  { categoria: "camas", nombre: "Cama con baúl 1.5 plazas", slug: "cama-con-baul", descripcion: "Cama de plaza y media con baúl tapizado al pie para guardar frazadas y ropa de cama. No incluye colchón.", precio: 1190, stock: 1, medidas: "Para colchón de 105 × 190 cm · baúl de 105 × 45 × 40 cm", material: "Estructura de melamina y tapiz de tela", color: "Rosa palo", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/cama-3.jpg"] },

  // --- Reposteros ---
  { categoria: "reposteros", nombre: "Repostero con vitrina Roble", slug: "repostero-vitrina-roble", descripcion: "Repostero de dos cuerpos con vitrina de vidrio, espacio para microondas y tablero de trabajo.", precio: 690, stock: 4, medidas: "120 × 180 × 45 cm", material: MELAMINA, color: "Roble", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/repostero-1.jpg"], destacado: true },
  { categoria: "reposteros", nombre: "Repostero Duna 2 cuerpos", slug: "repostero-duna", descripcion: "Repostero con puertas de vidrio esmerilado, repisas regulables y gabinete inferior de dos puertas.", precio: 640, stock: 3, medidas: "110 × 180 × 45 cm", material: MELAMINA, color: "Duna", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/repostero-2.jpg"] },
  { categoria: "reposteros", nombre: "Repostero Ébano con tablero granito", slug: "repostero-ebano-granito", descripcion: "Repostero en tono ébano con tablero tipo granito, nicho para horno y vitrinas superiores.", precio: 720, stock: 2, medidas: "120 × 185 × 45 cm", material: MELAMINA + " y tablero postformado", color: "Ébano y blanco", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/repostero-3.jpg"] },
  { categoria: "reposteros", nombre: "Repostero Blanco multiuso", slug: "repostero-blanco-multiuso", descripcion: "Repostero multiuso para cocina o lavandería, con nicho abierto y gabinetes de dos puertas.", precio: 590, stock: 5, medidas: "100 × 180 × 40 cm", material: MELAMINA, color: "Blanco y gris", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/repostero-4.jpg"] },

  // --- Closets ---
  { categoria: "closets", nombre: "Closet corredizo Roble con espejo", slug: "closet-corredizo-roble-espejo", descripcion: "Closet de dos puertas corredizas, una con espejo de cuerpo entero, cajones y maletero superior. Rieles de aluminio silenciosos.", precio: 1950, stock: 1, medidas: "180 × 240 × 60 cm", material: MELAMINA + " y espejo de 4 mm", color: "Roble", tiempoEntrega: "En stock: entrega e instalación en 3 a 5 días", imagenes: ["/images/closet-4.jpg"], destacado: true },
  { categoria: "closets", nombre: "Closet corredizo con zapatera", slug: "closet-corredizo-zapatera", descripcion: "Closet de puertas corredizas con zapatera extraíble lateral, cajonera y colgadores dobles.", precio: 2150, stock: 0, medidas: "200 × 240 × 60 cm", material: MELAMINA, color: "Nogal claro", tiempoEntrega: "Fabricación a pedido: 10 a 12 días", imagenes: ["/images/closet-1.jpg"] },
  { categoria: "closets", nombre: "Closet esquinero en L", slug: "closet-esquinero-l", descripcion: "Closet esquinero que aprovecha la esquina del dormitorio con dos frentes de puertas batientes y módulo de esquina giratorio.", precio: 2890, stock: 0, medidas: "Hasta 2.40 × 1.80 m de frentes · alto 2.40 m", material: MELAMINA, color: "Wengue", tiempoEntrega: "Fabricación a pedido: 12 a 15 días", imagenes: ["/images/closet-2.jpg"] },
  { categoria: "closets", nombre: "Closet Blanco con espejo corredizo", slug: "closet-blanco-espejo", descripcion: "Closet blanco con puerta de espejo corrediza, repisas laterales abiertas y cajonera central.", precio: 1790, stock: 1, medidas: "170 × 220 × 55 cm", material: MELAMINA + " y espejo de 4 mm", color: "Blanco", tiempoEntrega: "En stock: entrega en 3 a 4 días", imagenes: ["/images/closet-3.jpg"] },

  // --- Cocina ---
  { categoria: "cocina", nombre: "Cocina integral con isla", slug: "cocina-integral-isla", descripcion: "Proyecto de cocina integral con isla central, alacenas altas con iluminación LED y muebles bajos con tablero. Precio referencial para una cocina de 3 m lineales; el presupuesto final depende de tus medidas.", precio: 6500, stock: 0, medidas: "Referencial: 3 m lineales + isla de 1.20 m", material: "Melamina hidrorrepelente de 18 mm y tablero de cuarzo", color: "Madera clara y gris", tiempoEntrega: "Proyecto a medida: 15 a 20 días", imagenes: ["/images/cocina-1.png", "/images/cocina-2.png"], destacado: true },
  { categoria: "cocina", nombre: "Cocina en L madera y blanco", slug: "cocina-l-madera-blanco", descripcion: "Cocina en L con alacenas blancas, muebles bajos en tono madera, cajonera y espacio para cocina empotrada.", precio: 4800, stock: 0, medidas: "Referencial: 2.40 × 1.80 m", material: "Melamina hidrorrepelente de 18 mm", color: "Madera y blanco", tiempoEntrega: "Proyecto a medida: 12 a 15 días", imagenes: ["/images/cocina-3.jpg"] },
  { categoria: "cocina", nombre: "Cocina en U blanca", slug: "cocina-u-blanca", descripcion: "Cocina en U con muebles altos y bajos en blanco y tableros claros, máxima capacidad de almacenaje.", precio: 5600, stock: 0, medidas: "Referencial: 2.60 × 2.20 × 2.60 m", material: "Melamina hidrorrepelente de 18 mm", color: "Blanco", tiempoEntrega: "Proyecto a medida: 15 a 20 días", imagenes: ["/images/armado-3.jpg", "/images/armado-2.jpg"] },
  { categoria: "cocina", nombre: "Cocina moderna gris y negro", slug: "cocina-moderna-gris-negro", descripcion: "Cocina moderna con alacenas grises, muebles bajos en negro mate y luz LED bajo alacena.", precio: 4200, stock: 0, medidas: "Referencial: 2.80 m lineales", material: "Melamina hidrorrepelente de 18 mm", color: "Gris y negro", tiempoEntrega: "Proyecto a medida: 12 a 15 días", imagenes: ["/images/cliente-2-thumb.jpg", "/images/armado-1.jpg"] },

  // --- Sala y comedor ---
  { categoria: "sala-comedor", nombre: "Estante modular de sala", slug: "estante-modular-sala", descripcion: "Estante modular de piso a techo con casilleros abiertos para libros, adornos y plantas. Se adapta al ancho de tu pared.", precio: 520, stock: 2, medidas: "120 × 200 × 30 cm", material: MELAMINA, color: "Blanco con canto azul", tiempoEntrega: "En stock: entrega en 2 a 3 días", imagenes: ["/images/cliente-3-thumb.jpg"], destacado: true },
  { categoria: "sala-comedor", nombre: "Soporte articulado para TV", slug: "soporte-articulado-tv", descripcion: "Soporte de pared con brazo articulado para televisores de 32\" a 55\" (hasta 35 kg). Incluye la instalación si lo compras junto con un mueble.", precio: 120, stock: 10, medidas: "TV de 32\" a 55\" · VESA hasta 400 × 400", material: "Acero con pintura electrostática", color: "Negro", tiempoEntrega: "En stock: entrega en 1 a 2 días", imagenes: ["/images/cotizacion-1.jpg"] },

  // --- Servicios ---
  { categoria: "servicios", nombre: "Visita técnica y toma de medidas", slug: "visita-tecnica-medidas", descripcion: "Un especialista del taller visita tu casa, toma las medidas y te asesora con el diseño y los colores. El monto se descuenta si luego fabricamos tu mueble.", precio: 30, stock: 99, medidas: "Servicio a domicilio en Cañete", material: "—", color: "—", tiempoEntrega: "Se agenda en 1 a 2 días", imagenes: ["/images/cotizacion-1.jpg"] },
  { categoria: "servicios", nombre: "Armado e instalación a domicilio", slug: "armado-instalacion", descripcion: "Armado e instalación de muebles en tu domicilio por personal del taller, con nivelado, fijación a pared y limpieza final.", precio: 80, stock: 99, medidas: "Por mueble (roperos, reposteros y closets)", material: "—", color: "—", tiempoEntrega: "Se agenda con la entrega", imagenes: ["/images/armado-1.jpg", "/images/comedor-sala-1.jpg"] },
];

async function main() {
  console.log("Sembrando categorías…");
  for (const [orden, c] of categorias.entries()) {
    await db.categoria.upsert({
      where: { slug: c.slug },
      update: { ...c, orden },
      create: { ...c, orden },
    });
  }
  const cats = await db.categoria.findMany();
  const idPorSlug = new Map(cats.map((c) => [c.slug, c.id]));

  console.log("Sembrando productos…");
  for (const { categoria, ...p } of productos) {
    const data = { ...p, categoriaId: idPorSlug.get(categoria)!, destacado: p.destacado ?? false };
    await db.producto.upsert({ where: { slug: p.slug }, update: data, create: data });
  }

  console.log("Sembrando usuarios de demostración…");
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@mymmuebleria.pe";
  const adminPass = process.env.ADMIN_PASSWORD ?? "MyM-Admin-2026";
  const clientEmail = process.env.DEMO_CLIENT_EMAIL ?? "cliente@demo.pe";
  const clientPass = process.env.DEMO_CLIENT_PASSWORD ?? "Cliente-2026";

  await db.usuario.upsert({
    where: { email: adminEmail },
    update: { rol: "ADMIN" },
    create: { nombre: "Michell Guerrero", email: adminEmail, telefono: "916545909", rol: "ADMIN", passwordHash: await bcrypt.hash(adminPass, 10) },
  });
  const cliente = await db.usuario.upsert({
    where: { email: clientEmail },
    update: {},
    create: { nombre: "Rosa Huamán", email: clientEmail, telefono: "987654321", passwordHash: await bcrypt.hash(clientPass, 10) },
  });

  if ((await db.pedido.count()) === 0) {
    console.log("Creando pedidos y cotizaciones de ejemplo…");
    const p = (slug: string) => db.producto.findUniqueOrThrow({ where: { slug } });
    const ejemplos = [
      { items: [[await p("ropero-nogal-espejos"), 1], [await p("armado-instalacion"), 1]] as const, estado: "ENTREGADO" as const, dias: 21, entrega: "DELIVERY" as const, distrito: "Quilmaná" },
      { items: [[await p("repostero-vitrina-roble"), 1]] as const, estado: "EN_FABRICACION" as const, dias: 4, entrega: "RECOJO_TALLER" as const, distrito: null },
      { items: [[await p("cama-capitoneada-rosa"), 1]] as const, estado: "PENDIENTE_PAGO" as const, dias: 0, entrega: "DELIVERY" as const, distrito: "San Vicente de Cañete" },
    ];
    for (const e of ejemplos) {
      const subtotal = e.items.reduce((s, [prod, n]) => s + Number(prod.precio) * n, 0);
      const envio = e.entrega === "DELIVERY" ? (e.distrito === "Quilmaná" ? 0 : 25) : 0;
      const fecha = new Date(Date.now() - e.dias * 86_400_000);
      await db.pedido.create({
        data: {
          usuarioId: cliente.id,
          estado: e.estado,
          metodoEntrega: e.entrega,
          nombreContacto: cliente.nombre,
          telefono: cliente.telefono ?? "987654321",
          direccion: e.entrega === "DELIVERY" ? "Av. Principal 123" : null,
          distrito: e.distrito,
          subtotal,
          costoEnvio: envio,
          total: subtotal + envio,
          creadoEn: fecha,
          detalles: {
            create: e.items.map(([prod, n]) => ({
              productoId: prod.id,
              nombreProducto: prod.nombre,
              precioUnitario: prod.precio,
              cantidad: n,
              subtotal: Number(prod.precio) * n,
            })),
          },
          pagos:
            e.estado === "PENDIENTE_PAGO"
              ? undefined
              : {
                  create: {
                    proveedor: "SIMULADO",
                    estado: "APROBADO",
                    monto: subtotal + envio,
                    idTransaccion: `SIM-DEMO-${e.dias}`,
                    metodo: "visa",
                    ultimos4: "4242",
                    detalle: "Pago de demostración",
                    creadoEn: fecha,
                  },
                },
        },
      });
    }

    await db.cotizacion.createMany({
      data: [
        { usuarioId: cliente.id, nombre: cliente.nombre, email: cliente.email, telefono: "987654321", tipoMueble: "Cocina", ambiente: "Cocina", ancho: 280, alto: 240, fondo: 60, descripcion: "Quiero una cocina en L con alacenas hasta el techo y espacio para refrigeradora de 70 cm.", presupuesto: "S/ 3,000 – 5,000", estado: "RESPONDIDA", montoEstimado: 4350, respuesta: "Hola Rosa, para tu cocina en L de 2.80 m el presupuesto es S/ 4,350 con melamina hidrorrepelente e instalación. Podemos visitarte el sábado para confirmar medidas." },
        { nombre: "Jorge Salvatierra", email: "jorge.salvatierra@correo.pe", telefono: "945112233", tipoMueble: "Closets", ambiente: "Dormitorio principal", ancho: 220, alto: 240, fondo: 60, descripcion: "Closet de puertas corredizas con espejo y zapatera para el dormitorio principal.", presupuesto: "S/ 1,500 – 3,000", estado: "NUEVA" },
        { nombre: "Milagros Ccorimanya", email: "milagros.cc@correo.pe", telefono: "963778899", tipoMueble: "Roperos", ambiente: "Dormitorio de niños", ancho: 150, alto: 200, fondo: 50, descripcion: "Ropero pequeño con cajones para dos niños, colores claros.", presupuesto: "Menos de S/ 1,500", estado: "EN_REVISION" },
      ],
    });
  }

  const [nCat, nProd, nUsr, nPed, nCot] = await Promise.all([
    db.categoria.count(), db.producto.count(), db.usuario.count(), db.pedido.count(), db.cotizacion.count(),
  ]);
  console.log(`Listo: ${nCat} categorías, ${nProd} productos, ${nUsr} usuarios, ${nPed} pedidos, ${nCot} cotizaciones.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
