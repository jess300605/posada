export const rooms = [
  {
    slug: "suite-jardin",
    name: "Suite Jardín",
    price: 89,
    guests: 2,
    features: ["Terraza privada", "Cama king", "Desayuno artesanal"],
    image: "/images/suite-jardin.png",
    description: "Un refugio sereno rodeado de plantas tropicales, pensado para descansar sin prisa.",
  },
  {
    slug: "casa-del-cafe",
    name: "Casa del Café",
    price: 115,
    guests: 4,
    features: ["Sala de estar", "Cocina equipada", "Patio con hamaca"],
    image: "/images/casa-cafe.png",
    description: "Espacios amplios, madera cálida y el aroma del café de altura en cada mañana.",
  },
  {
    slug: "habitacion-volcan",
    name: "Habitación Volcán",
    price: 72,
    guests: 2,
    features: ["Vista al jardín", "Ducha de lluvia", "Rincón de lectura"],
    image: "/images/habitacion-volcan.png",
    description: "Un espacio íntimo y luminoso para reconectar con lo esencial y con la naturaleza.",
  },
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
