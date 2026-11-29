/*
 * Page content for the CHĀO website. Facts come from data/knowledge.js
 * (what the studio has published); this file adds layout copy and media lists.
 * Media: only the studio's own photos/videos in /media.
 */
import { PROJECTS as KB } from "../data/knowledge.js";

const kb = id => KB.find(p => p.id === id);

/* media helpers: img(name, alt) / vid(name, alt) — name without extension */
export const img = (name, alt, cap) => ({ kind: "img", name, alt, cap: cap || `${name.toUpperCase().replace(/-/g, "_")}.JPG` });
export const vid = (name, alt, cap) => ({ kind: "vid", name, alt, cap: cap || `${name.toUpperCase().replace(/-/g, "_")}.MP4` });

export const PROJECTS = [
  {
    id: "playa-turquesa", n: "01", name: "Playa Turquesa", short: "Playa Turquesa",
    tags: ["vivienda", "obra"], kicker: "Vivienda · obra 2026",
    cover: "pt-fachada", heroAlt: "Playa Turquesa: volumen de hormigón sobre basamento de piedra oscura",
    title: "Una caja clara,<br><em>abierta al horizonte.</em>",
    lead: "Una vivienda pensada como una caja rotunda y precisa: un volumen de hormigón visto apoyado sobre un basamento de piedra oscura, abierto de par en par hacia el paisaje.",
    body: [
      "Se entra por escalones de piedra hasta una gran puerta pivotante de madera. Adentro, un corredor en doble altura conduce la mirada hasta una ventana al horizonte; la piscina prolonga la casa hacia afuera.",
      "Los interiores trabajan con pocos materiales — hormigón, piedra, madera — y una luz integrada que se esconde en nichos y bordes. En octubre de 2026 el estudio la presentaba afinando los últimos detalles."
    ],
    quote: "Caja clara, rotunda y precisa, abierta de par en par al horizonte.",
    gallery: [
      img("pt-acceso", "Escalones de piedra en el acceso de Playa Turquesa", "ACCESO.JPG"),
      vid("pt-corredor", "Corredor en doble altura con ventana al horizonte", "CORREDOR.MP4"),
      img("pt-piscina", "Piscina abierta al paisaje", "PISCINA.JPG"),
      img("pt-nicho", "Nicho de hormigón iluminado", "NICHO.JPG"),
      vid("pt-fachada", "La fachada de hormigón y piedra en video", "FACHADA.MP4"),
      img("pt-madera", "Revestimiento de madera en el interior", "MADERA.JPG"),
      vid("pt-azul", "Espacio de hormigón bañado por luz azul", "LUZ_AZUL.MP4"),
      img("pt-ventana", "Ventana vertical en un muro de hormigón", "VENTANA.JPG"),
      img("pt-bano", "Baño con madera y piedra", "BANO.JPG"),
      vid("pt-reel", "Recorrido de obra en Playa Turquesa", "RECORRIDO.MP4")
    ]
  },
  {
    id: "interiorismo", n: "02", name: "Interiorismo de gran escala", short: "Interiorismo",
    tags: ["interiorismo"], kicker: "Interiorismo · 2026",
    cover: "int-escalera", coverVideo: true, heroAlt: "Escalera iluminada junto a un muro de piedra",
    title: "Rigor técnico,<br><em>a escala del cuerpo.</em>",
    lead: "Uno de los proyectos de interiorismo más significativos del estudio a la fecha: un desarrollo de gran escala donde la conceptualización espacial y el rigor técnico se unen.",
    body: [
      "Madera en listones verticales, una escalera que acompaña un muro de piedra con una línea de luz, griferías de latón, mármol y nichos iluminados.",
      "Cada pieza se dibuja y se ajusta en obra hasta que el encuentro entre materiales desaparece."
    ],
    quote: "Un desarrollo de gran escala donde la conceptualización espacial y el rigor técnico se unen para crear una obra de alto estándar.",
    gallery: [
      img("int-puerta", "Puerta de madera con listones verticales", "PUERTA.JPG"),
      vid("int-grifo", "Grifería de latón", "LATON.MP4"),
      img("int-marmol", "Revisión del mármol en obra", "MARMOL.JPG"),
      vid("int-luz", "Luz oculta en mobiliario a medida", "LUZ_OCULTA.MP4"),
      img("int-nicho", "Nicho iluminado y panel de madera", "NICHO.JPG"),
      img("int-escalera", "Escalera junto al muro de piedra", "ESCALERA.JPG")
    ]
  },
  {
    id: "guapuru", n: "03", name: "Guapurú", short: "Guapurú",
    tags: ["vivienda", "obra"], kicker: "Vivienda en el bosque · 2024 — 2025",
    cover: "gua-fachada", heroAlt: "Guapurú: casa larga y baja entre los árboles",
    title: "Del bosque,<br><em>no contra él.</em>",
    lead: "Guapurú nace entre árboles. Una losa larga vuela sobre columnas y la casa se implanta respetando el bosque que ya estaba en el terreno.",
    body: [
      "Las columnas se alinean con los troncos; la losa se extiende bajo la copa y deja que la sombra haga el trabajo del clima.",
      "El estudio publicó el detalle constructivo dibujado a mano junto al render del pabellón: lo que se dibuja a 1:20 es lo que se construye a 1:1."
    ],
    quote: "Dios está en las juntas.",
    gallery: [
      img("gua-losa", "Losa en voladizo sobre columnas, en obra", "LOSA.JPG"),
      vid("gua-reel", "Recorrido por el terreno arbolado", "GUAPURU.MP4"),
      img("gua-columna", "Columna y losa entre los árboles", "COLUMNA.JPG"),
      img("detalle-junta", "Detalle constructivo a mano y render del pabellón", "DETALLE_JUNTA.JPG"),
      img("gua-interior", "Espacio cubierto bajo la losa", "INTERIOR.JPG"),
      img("gua-muro", "Muro de hormigón con aberturas", "MURO.JPG")
    ]
  },
  {
    id: "terraza", n: "04", name: "Terraza con pérgola reticulada", short: "Terraza",
    tags: ["vivienda", "obra"], kicker: "En progreso · 2026",
    cover: "terraza-pergola", heroAlt: "Terraza con pérgola reticulada blanca sobre el bosque",
    title: "Una retícula<br><em>para la sombra.</em>",
    lead: "Una pérgola blanca reticulada sobre una terraza con vista al bosque. La retícula ordena el cielo y dibuja sombras que cambian durante el día.",
    body: [
      "Abajo, una mesada de piedra negra veteada; al costado, un volumen de piedra oscura todavía en construcción.",
      "Un proyecto en progreso, publicado por el estudio en junio de 2026."
    ],
    quote: "La luz es el último material.",
    gallery: [
      img("terraza-reticula", "Pérgola reticulada blanca contra el cielo", "RETICULA.JPG"),
      vid("terraza-volumen", "Volumen de piedra oscura en construcción", "PIEDRA.MP4"),
      img("terraza-obra", "El terreno en obra al atardecer", "OBRA.JPG")
    ]
  },
  {
    id: "materializando", n: "05", name: "Materializando", short: "Materializando",
    tags: ["vivienda", "obra"], kicker: "Avance de obra · 2026",
    cover: "mat-caja", coverVideo: true, heroAlt: "Vivienda en hormigón visto con voladizo",
    title: "Detalles<br><em>de la jornada.</em>",
    lead: "Una vivienda en hormigón visto, con un voladizo y grandes aberturas al paisaje, registrada por el estudio jornada a jornada.",
    body: [
      "El hormigón queda a la vista: el encofrado es también el acabado. Cada abertura enmarca un fragmento del paisaje.",
      "Publicado como “Materializando: detalles de la jornada” en julio de 2026."
    ],
    quote: "Los planos se desvanecen. La obra queda.",
    gallery: [
      vid("mat-voladizo", "Voladizo de hormigón visto", "VOLADIZO.MP4"),
      img("mat-marco", "Abertura que enmarca el paisaje", "MARCO.JPG"),
      vid("mat-vista", "Vista desde el interior en obra", "VISTA.MP4"),
      img("mat-paisaje", "La obra y el paisaje", "PAISAJE.JPG")
    ]
  },
  {
    id: "vivienda-render", n: "06", name: "Vivienda", short: "Vivienda",
    tags: ["vivienda", "render"], kicker: "Proyecto · render 2024",
    cover: "render-caja", heroAlt: "Render: vivienda blanca de dos niveles con palmera",
    title: "Del croquis<br><em>al render.</em>",
    lead: "Un volumen blanco de dos niveles sobre una base de hormigón, con una palmera que marca el acceso.",
    body: [
      "El estudio también publicó el paso del croquis a mano al render en un solo video: la idea rectora no cambia, solo gana materia y luz.",
      "Render y visualización son parte del método: permiten decidir con certeza antes de construir."
    ],
    quote: "Decidir con certeza antes de construir.",
    gallery: [
      vid("croquis-render", "Del croquis a mano al render", "CROQUIS_RENDER.MP4"),
      img("render-cielo", "Render de la vivienda bajo el cielo", "CIELO.JPG")
    ]
  },
  {
    id: "las-cruces", n: "07", name: "Las Cruces", short: "Las Cruces",
    tags: ["render"], kicker: "Croquis · 2024",
    cover: "croquis-lascruces", heroAlt: "Croquis axonométrico a mano en rojo",
    title: "Pensar<br><em>con la mano.</em>",
    lead: "Un croquis axonométrico a mano, en rojo, con los detalles de materiales y encuentros anotados.",
    body: [
      "Todo proyecto de CHĀO empieza así: en el terreno, con un lápiz. El croquis fija la idea rectora antes de cualquier plano técnico."
    ],
    quote: "La idea rectora aparece en el croquis.",
    gallery: [
      img("obra-pizarra", "Plantas y volúmenes en la pizarra del taller", "PIZARRA.JPG")
    ]
  }
].map(p => ({ ...p, kb: kb(p.id) }));

export const HERO = [
  // From first sketch to finished space. Only the sharpest originals (1200–1440px), each checked
  // for a clean crop on a 16:9 desktop and on a tall phone screen. `mobile` swaps in a portrait-friendly
  // shot where the desktop one doesn't hold up on a phone.
  { name: "obra-pizarra", file: "DISEÑO.JPG", alt: "Croquis del proyecto dibujados a mano sobre la pizarra del estudio", href: "/metodo" },
  { name: "gua-losa", file: "ESTRUCTURA.JPG", alt: "Guapurú: losa en voladizo sobre columnas, en obra", href: "/proyectos/guapuru" },
  { name: "gua-fachada", file: "OBRA_GRIS.JPG", alt: "Guapurú: casa larga y baja entre los árboles, en obra gris", href: "/proyectos/guapuru" },
  { name: "obra-terreno", mobile: "obra-galeria", file: "PIEDRA.JPG", alt: "Vivienda revestida en piedra oscura entre los árboles", mobileAlt: "Losa terminada con piezas de piedra oscura listas para colocar", href: "/proyectos" },
  { name: "terraza-pergola", file: "TERMINADO.JPG", alt: "Terraza terminada con pérgola reticulada blanca abierta sobre el bosque", href: "/proyectos/terraza" }
];

export const DAY = [
  { name: "pt-acceso", t: 6 * 60 + 20, label: "Acceso", text: "Entrada · primera luz sobre la piedra", alt: "Playa Turquesa: escalones de acceso en piedra" },
  { name: "pt-fachada", t: 12 * 60, label: "Fachada", text: "Fachada · el hormigón bajo el sol", alt: "Playa Turquesa: fachada de hormigón al mediodía" },
  { name: "pt-piscina", t: 16 * 60 + 30, label: "Piscina", text: "Piscina · abierta al horizonte", alt: "Playa Turquesa: piscina y horizonte por la tarde" },
  { name: "pt-nicho", t: 19 * 60 + 15, label: "Nicho", text: "Nicho · la luz se esconde en el muro", alt: "Playa Turquesa: nicho iluminado de hormigón" },
  { name: "pt-azul", t: 21 * 60, label: "Noche", text: "Noche · la casa se vuelve lámpara", alt: "Playa Turquesa: espacio en luz azul nocturna" }
];

export const MATERIALS = [
  { name: "Hormigón visto", img: "mat-caja", text: "El encofrado es el acabado. Envejece con dignidad bajo el sol del oriente." },
  { name: "Piedra oscura", img: "terraza-volumen", text: "Basamentos y muros que anclan la casa al suelo." },
  { name: "Granito lavado", img: "obra-terrazo", text: "Pisos continuos, frescos, que no piden mantenimiento." },
  { name: "Madera", img: "int-puerta", text: "Puertas pivotantes, listones y paneles: la parte cálida de la caja." },
  { name: "Latón", img: "int-grifo", text: "Griferías y detalles que ganan carácter con el uso." },
  { name: "Luz integrada", img: "pt-nicho", text: "Escondida en nichos, bordes y muebles. El último material." }
];

export const STEPS = [
  { n: "01", title: "Croquis", img: "croquis-lascruces", text: "Visitamos el terreno, escuchamos y dibujamos a mano. La idea rectora aparece aquí.", scale: "1:500" },
  { n: "02", title: "Concepto", img: "obra-pizarra", text: "Plantas y volúmenes en la pizarra del taller. Se decide el carácter del proyecto.", scale: "1:100" },
  { n: "03", title: "Anteproyecto y render", img: "render-cielo", text: "Materiales, luz y render para decidir con certeza antes de construir.", scale: "1:50" },
  { n: "04", title: "Proyecto ejecutivo", img: "detalle-junta", text: "Cada detalle constructivo dibujado, cada junta resuelta. Listo para cotizar.", scale: "1:20" },
  { n: "05", title: "Obra", img: "mat-vista", text: "Seguimiento en obra, jornada a jornada, hasta que el plano se vuelve casa.", scale: "1:1" }
];

export const SERVICES = [
  { n: "01", title: "Arquitectura", text: "Viviendas, desde el croquis en el terreno hasta el proyecto ejecutivo.", img: "pt-fachada" },
  { n: "02", title: "Interiorismo", text: "Interiores de cualquier escala: madera, piedra, iluminación integrada y mobiliario a medida.", img: "int-escalera" },
  { n: "03", title: "Render y visualización", text: "Dibujo arquitectónico y render para ver el proyecto antes de que exista.", img: "render-caja" },
  { n: "04", title: "Dirección de obra", text: "Seguimiento en obra, jornada a jornada, para que lo dibujado sea lo construido.", img: "obra-encofrado" }
];

export const FAQ = [
  ["¿Qué servicios ofrecen?", "Arquitectura residencial, interiorismo, render y visualización, y seguimiento de obra. Puedes contratarnos para el proceso completo o para una de estas partes."],
  ["¿Cómo empieza un proyecto?", "Con una conversación y una visita al terreno. Escuchamos, dibujamos a mano y te mostramos la idea rectora antes de pasar a planos técnicos. Puedes iniciar la solicitud desde la página de contacto o con Tato."],
  ["¿Cuánto cuestan los honorarios?", "Dependen de cada proyecto: escala, alcance y etapas. El equipo los confirma directamente después de conocer tu terreno y tu idea."],
  ["¿Hacen solo interiorismo o solo render?", "Sí. El interiorismo y el render también se toman como encargos independientes."],
  ["¿Cuánto tarda un proyecto?", "Los plazos dependen de la escala y del alcance; el equipo los define contigo al inicio. Siempre sabrás en qué etapa está tu proyecto y qué decisión sigue."],
  ["¿Dónde trabajan?", "El estudio está en Santa Cruz de la Sierra, Bolivia, y ahí construye su obra. Si tu proyecto está en otra ciudad, escríbenos y lo conversamos."]
];

export const REELS = [
  ["pt-reel", "PLAYA_TURQUESA.MP4"], ["mat-voladizo", "VOLADIZO.MP4"], ["int-grifo", "LATÓN.MP4"],
  ["obra-encofrado", "ENCOFRADO.MP4"], ["int-luz", "LUZ_OCULTA.MP4"], ["terraza-volumen", "PIEDRA.MP4"], ["mat-vista", "VISTA.MP4"]
];
