/* CHĀO Arquitectura: only facts the studio has published. Shared by the ten redesign concepts. */
window.CHAO = {
  ig: "https://www.instagram.com/chao_arquitectura/",
  dm: "https://ig.me/m/chao_arquitectura",
  city: "Santa Cruz de la Sierra, Bolivia",
  m: f => "/chao-media/" + f,
  projects: [
    { id: "playa-turquesa", n: "Playa Turquesa", t: "Vivienda unifamiliar", y: "2026", st: "Obra en etapa final", mat: ["hormigon", "piedra", "madera", "luz"],
      d: "Una caja clara, rotunda y precisa, abierta de par en par al horizonte. Volumen de hormigón sobre un basamento de piedra oscura.",
      img: "pt-fachada", vid: "pt-fachada", more: ["pt-acceso", "pt-piscina", "pt-corredor", "pt-nicho", "pt-madera", "pt-ventana"], url: "https://www.instagram.com/p/De-c0atkcYW/" },
    { id: "interiorismo", n: "Interiorismo de gran escala", t: "Interiorismo", y: "2026", st: "Desarrollo publicado", mat: ["piedra", "madera", "laton", "luz"],
      d: "Un desarrollo de gran escala donde la conceptualización espacial y el rigor técnico se unen para crear una obra de alto estándar.",
      img: "int-escalera", vid: "int-escalera", more: ["int-puerta", "int-grifo", "int-marmol", "int-nicho", "int-luz"], url: "https://www.instagram.com/p/DawEmpYkeUb/" },
    { id: "guapuru", n: "Guapurú", t: "Vivienda en el bosque", y: "2024–2025", st: "En obra", mat: ["hormigon", "madera"],
      d: "Una losa larga en voladizo sobre columnas, implantada entre los árboles y respetando el bosque existente.",
      img: "gua-losa", vid: "gua-reel", more: ["gua-columna", "gua-fachada", "gua-interior", "gua-muro"], url: "https://www.instagram.com/p/DGcGRT0IdMr/" },
    { id: "terraza", n: "Terraza con pérgola reticulada", t: "Terraza · vivienda", y: "2026", st: "En progreso", mat: ["piedra", "hormigon"],
      d: "Pérgola blanca reticulada sobre una terraza con vista al bosque. Mesada de piedra negra veteada.",
      img: "terraza-pergola", vid: "terraza-volumen", more: ["terraza-reticula", "terraza-volumen", "terraza-obra"], url: "https://www.instagram.com/p/DZq1ai6ETHQ/" },
    { id: "materializando", n: "Materializando", t: "Vivienda en hormigón visto", y: "2026", st: "Avance de obra", mat: ["hormigon"],
      d: "Volumen de hormigón visto con voladizo y grandes aberturas al paisaje. Detalles de la jornada.",
      img: "mat-caja", vid: "mat-caja", more: ["mat-voladizo", "mat-vista", "mat-marco", "mat-paisaje"], url: "https://www.instagram.com/p/DajgIDTEZmY/" },
    { id: "vivienda-render", n: "Vivienda (render)", t: "Proyecto de vivienda", y: "2024", st: "Proyecto en render", mat: ["hormigon"],
      d: "Volumen blanco de dos niveles sobre base de hormigón, con palmera en el acceso. Del croquis a mano al render.",
      img: "render-caja", vid: "croquis-render", more: ["render-cielo"], url: "https://www.instagram.com/p/DBfAqwSP0FO/" },
    { id: "las-cruces", n: "Las Cruces", t: "Croquis axonométrico", y: "2024", st: "Croquis publicado", mat: [],
      d: "Croquis axonométrico a mano en rojo, con detalles de materiales y encuentros.",
      img: "croquis-lascruces", vid: null, more: ["detalle-junta"], url: "https://www.instagram.com/p/C_bnD4yPsrY/" }
  ],
  process: [
    ["01", "Croquis", "Visita al terreno y dibujo a mano."],
    ["02", "Concepto", "Plantas y volúmenes."],
    ["03", "Anteproyecto", "Desarrollo y render."],
    ["04", "Proyecto ejecutivo", "Cada detalle y cada junta, resueltos."],
    ["05", "Obra", "Seguimiento jornada a jornada."]
  ],
  services: [
    ["Arquitectura residencial", "Viviendas, desde el croquis al proyecto ejecutivo."],
    ["Interiorismo", "Incluso de gran escala: madera, piedra, luz integrada, mobiliario a medida."],
    ["Render y dibujo", "Dibujo arquitectónico y visualización."],
    ["Dirección de obra", "Seguimiento y dirección, día a día."]
  ],
  materials: [
    ["hormigon", "Hormigón visto", "#9a9893"], ["piedra", "Piedra oscura", "#2e2d2b"], ["terrazo", "Granito lavado", "#c9c3b8"],
    ["madera", "Madera", "#7a5236"], ["laton", "Latón", "#b8964f"], ["luz", "Luz integrada", "#f3dfae"]
  ]
};
