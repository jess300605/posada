export const rooms = [
  {
    slug: "apartamento-1",
    name: "Apartamento 1",
    price: 89,
    guests: 2,
    area: 32,
    beds: "1 cama",
    wifiSpeed: "100 Mbps",
    features: ["Sala privada", "Aire acondicionado", "Baño privado"],
    amenities: ["Wi-Fi", "Aire acondicionado", "Sala privada", "Baño privado"],
    image: "/images/suite-jardin.png",
    photos: ["/images/suite-jardin.png", "/images/bano-posada.png", "/images/posada-jardin.png"],
    occupiedDates: ["2026-12-05", "2026-12-06", "2026-12-15", "2026-12-16", "2026-12-17"],
    description: "Apartamento privado con cama, aire acondicionado, baño propio y sala para descansar a tu ritmo.",
  },
  {
    slug: "apartamento-2",
    name: "Apartamento 2",
    price: 115,
    guests: 4,
    area: 58,
    beds: "1 cama",
    wifiSpeed: "100 Mbps",
    features: ["Sala privada", "Aire acondicionado", "Baño privado"],
    amenities: ["Wi-Fi", "Aire acondicionado", "Sala privada", "Baño privado"],
    image: "/images/casa-cafe.png",
    photos: ["/images/casa-cafe.png", "/images/bano-posada.png", "/images/posada-jardin.png"],
    occupiedDates: ["2026-12-08", "2026-12-09", "2026-12-22", "2026-12-23"],
    description: "Apartamento privado con cama, aire acondicionado, baño propio y sala para compartir momentos tranquilos.",
  },
];

export const galleryCategories = ["Todas", "Exteriores y jardines", "Dormitorios", "Baños", "Áreas sociales", "Entorno y vistas"] as const;

export const galleryPhotos = [
  { src: "/images/posada-jardin.png", alt: "Jardines tropicales alrededor de la posada", category: "Exteriores y jardines", ratio: "4 / 3" },
  { src: "/images/suite-jardin.png", alt: "Dormitorio luminoso de la Suite Jardín", category: "Dormitorios", ratio: "3 / 4" },
  { src: "/images/paisaje-salvador.png", alt: "Montañas verdes en el paisaje de El Salvador", category: "Entorno y vistas", ratio: "4 / 3" },
  { src: "/images/casa-cafe.png", alt: "Sala cálida de Casa del Café", category: "Áreas sociales", ratio: "4 / 3" },
  { src: "/images/habitacion-volcan.png", alt: "Dormitorio iluminado de uno de los apartamentos", category: "Dormitorios", ratio: "3 / 4" },
  { src: "/images/posada-jardin.png", alt: "Vegetación tropical en el jardín de la posada", category: "Exteriores y jardines", ratio: "1 / 1" },
  { src: "/images/casa-cafe.png", alt: "Detalles acogedores del área social", category: "Áreas sociales", ratio: "3 / 4"},
  { src: "/images/paisaje-salvador.png", alt: "Vista abierta hacia las montañas", category: "Entorno y vistas", ratio: "3 / 4" },
  { src: "/images/suite-jardin.png", alt: "Rincón de descanso con textiles naturales", category: "Dormitorios", ratio: "4 / 3" },
  { src: "/images/bano-posada.png", alt: "Baño privado con ducha de lluvia y detalles naturales", category: "Baños", ratio: "4 / 3" },
  { src: "/images/posada-jardin.png", alt: "Sendero rodeado de plantas tropicales", category: "Exteriores y jardines", ratio: "3 / 4" },
];

export const reviews = [
  { name: "María Fernanda", origin: "San José, Costa Rica", quote: "Un lugar lleno de calma y detalles preciosos. Nos sentimos en casa desde el primer momento.", stay: "Viajó en pareja" },
  { name: "Andrés y Lucía", origin: "Ciudad de Guatemala", quote: "El jardín, la atención y las recomendaciones locales hicieron nuestro viaje inolvidable.", stay: "Escapada de fin de semana" },
  { name: "Sofía R.", origin: "San Salvador, El Salvador", quote: "La habitación era hermosa y muy cómoda. Volveríamos sin pensarlo dos veces.", stay: "Viajó en familia" },
];

export const heroImages = [
  "/images/posada-jardin.png",
  "/images/casa-cafe.png",
  "/images/habitacion-volcan.png",
];
