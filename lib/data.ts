export const rooms = [
  {
    slug: "suite-jardin",
    name: "Suite Jardín",
    price: 89,
    guests: 2,
    area: 32,
    beds: "1 King + 1 sofá cama Queen",
    wifiSpeed: "100 Mbps",
    features: ["Terraza privada", "Cama king", "Desayuno artesanal"],
    amenities: ["Wi-Fi", "Aire acondicionado", "Cocina privada", "Escritorio de trabajo", "Estacionamiento", "Baño privado"],
    image: "/images/suite-jardin.png",
    photos: ["/images/suite-jardin.png", "/images/posada-jardin.png", "/images/paisaje-salvador.png"],
    occupiedDates: ["2026-12-05", "2026-12-06", "2026-12-15", "2026-12-16", "2026-12-17"],
    description: "Un refugio sereno rodeado de plantas tropicales, pensado para descansar sin prisa.",
  },
  {
    slug: "casa-del-cafe",
    name: "Casa del Café",
    price: 115,
    guests: 4,
    area: 58,
    beds: "1 King + 1 sofá cama Queen",
    wifiSpeed: "100 Mbps",
    features: ["Sala de estar", "Cocina equipada", "Patio con hamaca"],
    amenities: ["Wi-Fi", "Aire acondicionado", "Cocina privada", "Escritorio de trabajo", "Estacionamiento", "Baño privado"],
    image: "/images/casa-cafe.png",
    photos: ["/images/casa-cafe.png", "/images/suite-jardin.png", "/images/posada-jardin.png"],
    occupiedDates: ["2026-12-08", "2026-12-09", "2026-12-22", "2026-12-23"],
    description: "Espacios amplios, madera cálida y el aroma del café de altura en cada mañana.",
  },
  {
    slug: "habitacion-volcan",
    name: "Habitación Volcán",
    price: 72,
    guests: 2,
    area: 26,
    beds: "1 King",
    wifiSpeed: "100 Mbps",
    features: ["Vista al jardín", "Ducha de lluvia", "Rincón de lectura"],
    amenities: ["Wi-Fi", "Aire acondicionado", "Cocina privada", "Escritorio de trabajo", "Estacionamiento", "Baño privado"],
    image: "/images/habitacion-volcan.png",
    photos: ["/images/habitacion-volcan.png", "/images/paisaje-salvador.png", "/images/suite-jardin.png"],
    occupiedDates: ["2026-12-02", "2026-12-03", "2026-12-12", "2026-12-13", "2026-12-28"],
    description: "Un espacio íntimo y luminoso para reconectar con lo esencial y con la naturaleza.",
  },
];

export const galleryCategories = ["Todas", "Exteriores y jardines", "Dormitorios", "Baños", "Áreas sociales", "Entorno y vistas"] as const;

export const galleryPhotos = [
  { src: "/images/posada-jardin.png", alt: "Jardines tropicales alrededor de la posada", category: "Exteriores y jardines", ratio: "4 / 3" },
  { src: "/images/suite-jardin.png", alt: "Dormitorio luminoso de la Suite Jardín", category: "Dormitorios", ratio: "3 / 4" },
  { src: "/images/paisaje-salvador.png", alt: "Montañas verdes en el paisaje de El Salvador", category: "Entorno y vistas", ratio: "4 / 3" },
  { src: "/images/casa-cafe.png", alt: "Sala cálida de Casa del Café", category: "Áreas sociales", ratio: "4 / 3" },
  { src: "/images/habitacion-volcan.png", alt: "Habitación Volcán con luz natural", category: "Dormitorios", ratio: "3 / 4" },
  { src: "/images/posada-jardin.png", alt: "Vegetación tropical en el jardín de la posada", category: "Exteriores y jardines", ratio: "1 / 1" },
  { src: "/images/casa-cafe.png", alt: "Detalles de madera y café en la casa", category: "Áreas sociales", ratio: "3 / 4" },
  { src: "/images/paisaje-salvador.png", alt: "Vista abierta hacia las montañas", category: "Entorno y vistas", ratio: "3 / 4" },
  { src: "/images/suite-jardin.png", alt: "Rincón de descanso con textiles naturales", category: "Dormitorios", ratio: "4 / 3" },
  { src: "/images/bano-posada.png", alt: "Baño privado con ducha de lluvia y detalles naturales", category: "Baños", ratio: "4 / 3" },
  { src: "/images/posada-jardin.png", alt: "Sendero rodeado de plantas tropicales", category: "Exteriores y jardines", ratio: "3 / 4" },
  { src: "/images/casa-cafe.png", alt: "Comedor compartido con detalles artesanales", category: "Áreas sociales", ratio: "4 / 3" },
];

export const recommendations = [
  { type: "A la mesa", title: "Comedor La Casona", detail: "Cocina salvadoreña de temporada", icon: "01" },
  { type: "Recién hecho", title: "Panadería El Trigal", detail: "Pan dulce y café de la zona", icon: "02" },
  { type: "A cielo abierto", title: "Mirador de la Cruz", detail: "Atardeceres sobre el valle", icon: "03" },
  { type: "Con guía local", title: "Ruta del café", detail: "Fincas, historias y una buena taza", icon: "04" },
];

export const reviews = [
  { name: "María Fernanda", origin: "San José, Costa Rica", quote: "Un lugar lleno de calma y detalles preciosos. El café de bienvenida ya nos hizo sentir en casa.", stay: "Viajó en pareja" },
  { name: "Andrés y Lucía", origin: "Ciudad de Guatemala", quote: "El jardín, la atención y las recomendaciones locales hicieron nuestro viaje inolvidable.", stay: "Escapada de fin de semana" },
  { name: "Sofía R.", origin: "San Salvador, El Salvador", quote: "La habitación era hermosa y muy cómoda. Volveríamos sin pensarlo dos veces.", stay: "Viajó en familia" },
];

export const heroImages = [
  "/images/posada-jardin.png",
  "/images/casa-cafe.png",
  "/images/habitacion-volcan.png",
];
