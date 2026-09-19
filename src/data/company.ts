// Datos reales de la empresa (entrevista + redes sociales + brief oficial).
// Los campos marcados TODO faltan por confirmar con la empresa.

export const company = {
  name: "M&M Mueblería y Taller en Melamine",
  shortName: "M&M",
  tagline: "Fabricantes de muebles en melamina a tu medida",
  rubro: "Mueblería y taller de fabricación en melamina",
  location: "Quilmaná, Cañete, Lima",
  manager: "Michell Guerrero",
  specialist: "Carlos M. Guerrero Quispe",
  whatsapp: ["916 545 909", "921 003 264"],
  // TODO: pedir un correo real de contacto (Michell o Carlos)
  contactEmail: "contacto@mymmuebleria.pe",
  contactPerson: {
    name: "Carlos M. Guerrero Quispe",
    role: "Especialista / Taller",
  },
  social: {
    facebook:
      "https://www.facebook.com/MyMmuebleriaytallerdemelamine",
    tiktok: "https://www.tiktok.com/@mymmuebleria2",
  },
  about: `M&M Mueblería nació en plena época de pandemia, hace aproximadamente 5 años,
gracias al esfuerzo, la visión y los ahorros iniciales de sus fundadores en
Cañete - Quilmaná. Comenzamos operando de manera muy rústica, fabricando
nuestros primeros trabajos y cortando piezas con una inversión inicial
modesta, trabajando inicialmente desde una sala y adaptándonos a las
dificultades del contexto nacional.

Con el paso del tiempo, el compromiso con la excelencia nos permitió crecer,
alquilar un local comercial y ampliar nuestras instalaciones físicas con
maquinaria especializada para el corte y canteado de tableros. Hoy en día,
nos hemos consolidado como un taller y mueblería de referencia en Lima
Provincia.

Trabajamos de la mano con marcas de prestigio como Pelikano para garantizar
acabados de la más alta calidad, ofreciendo tanto muebles de línea con
medidas estándar como proyectos completamente personalizados, diseñados
según el espacio real de cada cliente.`,
  mission:
    "Diseñar y fabricar muebles funcionales y de calidad para el hogar, tanto en modelos estándar como personalizados, brindando una atención cercana y de confianza para convertir los espacios de nuestros clientes en lugares cómodos y acogedores.",
  vision:
    "Consolidarnos en los próximos años como una mueblería de referencia en Lima Sur, modernizando nuestros canales de atención digital y expandiendo nuestro mercado para llegar a más hogares que buscan calidad y buen diseño.",
  objectives: {
    main: [
      "Duplicar el volumen de ventas y ampliar el alcance comercial del negocio, llegando a más clientes fuera de la localidad de Quilmaná mediante el uso de la plataforma digital.",
      "Digitalizar la atención al cliente implementando un catálogo web interactivo y actualizado que facilite la consulta de precios y modelos.",
    ],
    specific: [
      "Facilitar la búsqueda y selección rápida de productos organizados por categorías (roperos, reposteros, camas, etc.).",
      "Agilizar la gestión de cotizaciones y diseños personalizados apoyándose en herramientas tecnológicas, para dar respuestas ágiles a las consultas de los clientes.",
      "Proyectar formalidad y confianza en el entorno digital, mostrando catálogos claros y asegurando un canal de comunicación directo (como WhatsApp) desde la web.",
    ],
  },
  history: `M&M nació hace aproximadamente 5 años, en plena pandemia, con una inversión
inicial modesta: cortando piezas y fabricando los primeros trabajos desde
una sala de casa. Con el compromiso con la excelencia, el negocio creció
hasta alquilar un local comercial propio y equiparlo con maquinaria
especializada para el corte y canteado de tableros, consolidándose como un
taller y mueblería de referencia en Lima Provincia.`,
  products: [
    { name: "Roperos", description: "A medida o en línea estándar" },
    { name: "Camas y camarotes", description: "Distintos tamaños y diseños" },
    { name: "Reposteros", description: "Para dormitorio y áreas de servicio" },
    { name: "Closets", description: "Diseñados según el espacio del cliente" },
    { name: "Muebles de cocina", description: "Con tratamiento para sellado" },
    { name: "Comedores y muebles de sala", description: "Diseños a pedido" },
  ],
  services: [
    {
      name: "Cotización de proyectos a medida",
      description:
        "Tomamos las medidas de tu espacio y diseñamos el mueble a tu gusto.",
    },
    {
      name: "Armado e instalación",
      description: "Servicio de armado de muebles en el domicilio del cliente.",
    },
  ],
  clients: [
    {
      type: "Público particular",
      description:
        "Familias y personas naturales: nuestros principales compradores. Buscan amoblar ambientes específicos de sus casas (dormitorios, salas o cocinas) o solicitan proyectos a medida adaptados al espacio exacto de sus viviendas.",
    },
    {
      type: "Optimización de espacios pequeños",
      description:
        "Propietarios de departamentos o casas con áreas reducidas que requieren soluciones funcionales hechas a la medida exacta.",
    },
  ],
  categories: [
    { name: "Roperos", icon: "shirt" as const },
    { name: "Camas", icon: "bed" as const },
    { name: "Reposteros", icon: "archive" as const },
    { name: "Closets", icon: "door" as const },
    { name: "Cocina", icon: "kitchen" as const },
    { name: "Comedor", icon: "dining" as const },
  ],
  allies: [
    { name: "Pelikano", description: "Paneles decorativos", logo: "/images/aliado-pelikano.png" },
    { name: "Paneles Andinos", description: "Paneles y melamina", logo: "/images/aliado-paneles-andinos.png" },
    { name: "Melamina Vesto", description: "Proveedor de melamina", logo: "/images/aliado-melamina-vesto.png" },
    { name: "Tableros Hispanos", description: "Proveedor de tableros", logo: "/images/aliado-tableros-hispanos.png" },
  ],
} as const;

export const navLinks = [
  { label: "Inicio", href: "#inicio" },
  { label: "Nosotros", href: "#nosotros" },
  { label: "Productos", href: "#productos" },
  { label: "Contacto", href: "#contacto" },
] as const;
