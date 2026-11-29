/*
 * CHĀO — knowledge base for the "Alero" receptionist.
 * Single source of truth used by:
 *   - api/chat.js  (server: injected into the model's system prompt)
 *   - concierge.js (browser: project cards, quick answers, intake)
 * Only facts published by the studio (Instagram captions, photos, dates) live here.
 * Anything not listed (fees, address, phone, hours, team, years in business) is UNKNOWN
 * and must be handed off to a person.
 */
export const STUDIO = {
  name: "CHĀO Arquitectura",
  handle: "@chao_arquitectura",
  instagram: "https://www.instagram.com/chao_arquitectura/",
  dm: "https://ig.me/m/chao_arquitectura",
  city: "Santa Cruz de la Sierra, Bolivia",
  timezone: "America/La_Paz",
  services: [
    { id: "arquitectura", es: "Arquitectura residencial (viviendas, desde el croquis al proyecto ejecutivo)", en: "Residential architecture (houses, from sketch to construction documents)" },
    { id: "interiorismo", es: "Interiorismo, incluso de gran escala (madera, piedra, iluminación integrada, mobiliario a medida)", en: "Interior design, including large-scale projects (wood, stone, integrated lighting, built-ins)" },
    { id: "render", es: "Render, dibujo arquitectónico y visualización", en: "Renders, architectural drawing and visualisation" },
    { id: "obra", es: "Seguimiento y dirección de obra", en: "Site supervision and construction follow-up" }
  ],
  philosophy: [
    "Arquitectura esencial: pocos materiales, honestos, bien resueltos.",
    "“Dios está en las juntas” — cada detalle constructivo se dibuja antes de llegar a obra.",
    "Una caja clara, rotunda y precisa, abierta de par en par al horizonte.",
    "Materiales recurrentes: hormigón visto, piedra oscura, granito lavado (terrazo), madera, latón, luz integrada."
  ],
  process: [
    { n: "01", es: "Croquis — visita al terreno y dibujo a mano", en: "Sketch — site visit and hand drawing" },
    { n: "02", es: "Concepto — plantas y volúmenes", en: "Concept — plans and massing" },
    { n: "03", es: "Anteproyecto y render", en: "Design development and renders" },
    { n: "04", es: "Proyecto ejecutivo — cada detalle y junta resueltos", en: "Construction documents — every detail and joint resolved" },
    { n: "05", es: "Obra — seguimiento jornada a jornada", en: "Construction — day-by-day follow-up" }
  ],
  unknown: ["honorarios / precios", "dirección del taller", "teléfono", "horario de atención", "nombres del equipo", "años de trayectoria", "plazos exactos de obra", "presupuestos de construcción"]
};

export const PROJECTS = [
  {
    id: "playa-turquesa",
    name: "Playa Turquesa",
    type: { es: "Vivienda unifamiliar", en: "Single-family house" },
    status: { es: "Obra en etapa final (octubre 2026: “afinando los últimos detalles”)", en: "Construction in its final stage (October 2026: “fine-tuning the last details”)" },
    year: "2026",
    place: "Santa Cruz, Bolivia",
    facts: [
      "Caja clara, rotunda y precisa, abierta de par en par al horizonte.",
      "Volumen superior de hormigón sobre basamento de piedra oscura; puerta pivotante de madera; escalones de piedra en el acceso.",
      "Piscina abierta al paisaje; corredor interior en doble altura con ventana al horizonte.",
      "Interiores con nichos de hormigón iluminados, madera y piedra; iluminación integrada."
    ],
    image: "/media/pt-fachada-s.jpg",
    post: "https://www.instagram.com/p/De-c0atkcYW/"
  },
  {
    id: "interiorismo",
    name: "Interiorismo de gran escala",
    type: { es: "Interiorismo", en: "Interior design" },
    status: { es: "Desarrollo y evolución publicados en julio 2026", en: "Development published July 2026" },
    year: "2026",
    place: "Santa Cruz, Bolivia",
    facts: [
      "Descrito por el estudio como uno de sus proyectos de interiorismo más significativos a la fecha.",
      "“Un desarrollo de gran escala donde la conceptualización espacial y el rigor técnico se unen para crear una obra de alto estándar.”",
      "Puerta de madera con listones verticales, escalera con muro de piedra y luz lineal, griferías de latón, mármol, nichos iluminados."
    ],
    image: "/media/int-escalera-s.jpg",
    post: "https://www.instagram.com/p/DawEmpYkeUb/"
  },
  {
    id: "guapuru",
    name: "Guapurú",
    type: { es: "Vivienda en el bosque", en: "House in the forest" },
    status: { es: "En obra entre 2024 y 2025", en: "Under construction 2024–2025" },
    year: "2024–2025",
    place: "Santa Cruz, Bolivia",
    facts: [
      "Una losa larga en voladizo sobre columnas, entre los árboles del terreno.",
      "La casa se implanta respetando el bosque existente.",
      "El estudio publicó el detalle constructivo a mano junto al render del pabellón con columnas."
    ],
    image: "/media/gua-losa-s.jpg",
    post: "https://www.instagram.com/p/DGcGRT0IdMr/"
  },
  {
    id: "terraza",
    name: "Terraza con pérgola reticulada",
    type: { es: "Terraza / vivienda", en: "Roof terrace / house" },
    status: { es: "En progreso (junio 2026)", en: "In progress (June 2026)" },
    year: "2026",
    place: "Santa Cruz, Bolivia",
    facts: [
      "Pérgola blanca reticulada sobre una terraza con vista al bosque.",
      "Mesada de piedra negra veteada; volumen de piedra oscura en construcción."
    ],
    image: "/media/terraza-pergola-s.jpg",
    post: "https://www.instagram.com/p/DZq1ai6ETHQ/"
  },
  {
    id: "materializando",
    name: "Materializando (avance de obra)",
    type: { es: "Vivienda en hormigón visto", en: "Exposed-concrete house" },
    status: { es: "Avance de obra publicado en julio 2026", en: "Site progress published July 2026" },
    year: "2026",
    place: "Santa Cruz, Bolivia",
    facts: [
      "Volumen de hormigón visto con voladizo y grandes aberturas al paisaje.",
      "Publicado como “Materializando: detalles de la jornada”."
    ],
    image: "/media/mat-caja-s.jpg",
    post: "https://www.instagram.com/p/DajgIDTEZmY/"
  },
  {
    id: "vivienda-render",
    name: "Vivienda (render)",
    type: { es: "Proyecto de vivienda", en: "House design" },
    status: { es: "Proyecto presentado en render (2024)", en: "Design shown as a render (2024)" },
    year: "2024",
    place: "Santa Cruz, Bolivia",
    facts: [
      "Volumen blanco de dos niveles sobre base de hormigón, con palmera en el acceso.",
      "El estudio también publicó un video del croquis a mano convertido en render (septiembre 2024)."
    ],
    image: "/media/render-caja-s.jpg",
    post: "https://www.instagram.com/p/DBfAqwSP0FO/"
  },
  {
    id: "las-cruces",
    name: "Las Cruces (croquis)",
    type: { es: "Croquis axonométrico", en: "Axonometric sketch" },
    status: { es: "Croquis publicado en septiembre 2024", en: "Sketch published September 2024" },
    year: "2024",
    place: "Bolivia",
    facts: ["Croquis axonométrico a mano en rojo, con detalles de materiales y encuentros."],
    image: "/media/croquis-lascruces-s.jpg",
    post: "https://www.instagram.com/p/C_bnD4yPsrY/"
  }
];

/* Plain-text version for the model's system prompt. */
export function knowledgeText() {
  const s = STUDIO;
  const lines = [];
  lines.push(`ESTUDIO: ${s.name} (${s.handle}), ${s.city}. Instagram: ${s.instagram}`);
  lines.push("SERVICIOS:");
  s.services.forEach(x => lines.push(`- [${x.id}] ${x.es} / ${x.en}`));
  lines.push("FILOSOFÍA:");
  s.philosophy.forEach(x => lines.push(`- ${x}`));
  lines.push("PROCESO:");
  s.process.forEach(x => lines.push(`- ${x.n} ${x.es} / ${x.en}`));
  lines.push("PROYECTOS (id — nombre — tipo — estado — hechos):");
  PROJECTS.forEach(p => lines.push(`- [${p.id}] ${p.name} — ${p.type.es} — ${p.status.es} — ${p.facts.join(" ")} Post: ${p.post}`));
  lines.push(`DATOS QUE NO TENEMOS (nunca inventar; ofrecer contacto humano): ${s.unknown.join(", ")}.`);
  lines.push(`CONTACTO: mensaje directo por Instagram ${s.dm}. También el formulario "Iniciar un proyecto" de la web.`);
  return lines.join("\n");
}
