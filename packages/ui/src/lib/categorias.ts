/**
 * Catálogo de categorías de eventos con color, espejo del `packages/shared`
 * del backend (mismo orden y valores).
 *
 * `solido` = chip relleno con el color; `borde` = fondo blanco con borde del
 * color (inscripción vs. desarrollo, como el póster).
 */

export type CategoriaEventoEstilo = "solido" | "borde";

export type CategoriaEvento = {
  id: string;
  label: string;
  color: string;
  estilo: CategoriaEventoEstilo;
};

export const CATEGORIAS_EVENTO: readonly CategoriaEvento[] = [
  { id: "evento", label: "Evento", color: "#79082e", estilo: "solido" },
  { id: "receso", label: "Receso", color: "#d6ebc4", estilo: "solido" },
  {
    id: "inscripcion-cursada",
    label: "Inscripción a cursada",
    color: "#79082e",
    estilo: "solido",
  },
  { id: "cursada", label: "Cursada", color: "#79082e", estilo: "borde" },
  {
    id: "examen-inscripcion-1",
    label: "Inscripción exámenes 1ª época",
    color: "#3f8fd0",
    estilo: "solido",
  },
  {
    id: "examen-desarrollo-1",
    label: "Exámenes 1ª época",
    color: "#3f8fd0",
    estilo: "borde",
  },
  {
    id: "examen-inscripcion-2",
    label: "Inscripción exámenes 2ª época",
    color: "#5a9e4e",
    estilo: "solido",
  },
  {
    id: "examen-desarrollo-2",
    label: "Exámenes 2ª época",
    color: "#5a9e4e",
    estilo: "borde",
  },
  {
    id: "examen-inscripcion-3",
    label: "Inscripción exámenes 3ª época",
    color: "#7b3fa0",
    estilo: "solido",
  },
  {
    id: "examen-desarrollo-3",
    label: "Exámenes 3ª época",
    color: "#7b3fa0",
    estilo: "borde",
  },
  {
    id: "turno-especial-inscripcion",
    label: "Inscripción turno especial",
    color: "#c8942e",
    estilo: "solido",
  },
  {
    id: "turno-especial-desarrollo",
    label: "Turno especial",
    color: "#c8942e",
    estilo: "borde",
  },
  {
    id: "mesa-especial-inscripcion",
    label: "Inscripción mesa especial",
    color: "#c0237b",
    estilo: "solido",
  },
  {
    id: "mesa-especial-desarrollo",
    label: "Mesa especial",
    color: "#c0237b",
    estilo: "borde",
  },
  {
    id: "feriado-nacional",
    label: "Feriado nacional",
    color: "#c8942e",
    estilo: "solido",
  },
  {
    id: "feriado-nacional-trasladable",
    label: "Feriado nacional trasladable",
    color: "#b87fd1",
    estilo: "solido",
  },
  {
    id: "feriado-provincial-corrientes",
    label: "Feriado provincial (Corrientes)",
    color: "#57a05b",
    estilo: "solido",
  },
  {
    id: "feriado-provincial-chaco",
    label: "Feriado provincial (Chaco)",
    color: "#c0237b",
    estilo: "solido",
  },
];

const CATEGORIA_FALLBACK = CATEGORIAS_EVENTO[0];
const CATEGORIA_POR_ID = new Map(
  CATEGORIAS_EVENTO.map((categoria) => [categoria.id, categoria]),
);

/** Categoría del id, o `evento` si el id es desconocido. */
export function categoriaEvento(id: string): CategoriaEvento {
  return CATEGORIA_POR_ID.get(id) ?? CATEGORIA_FALLBACK;
}

/** Texto claro u oscuro, el que contraste mejor sobre ese color de fondo. */
function textoLegible(hex: string): string {
  const value = Number.parseInt(hex.slice(1), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map(
    (channel) => {
      const normalized = channel / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    },
  );
  const luminance =
    0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return luminance > 0.4 ? "#1c1c1c" : "#ffffff";
}

/** Estilos de chip: `solido` relleno, `borde` fondo blanco con borde del color. */
export function estiloChipCategoria(id: string): {
  backgroundColor: string;
  borderColor: string;
  color: string;
} {
  const categoria = categoriaEvento(id);
  if (categoria.estilo === "borde") {
    return {
      backgroundColor: "#ffffff",
      borderColor: categoria.color,
      color: categoria.color,
    };
  }
  return {
    backgroundColor: categoria.color,
    borderColor: categoria.color,
    color: textoLegible(categoria.color),
  };
}

/** Barra del día completo: siempre rellena con el color de la categoría. */
export function estiloBarraCategoria(id: string): {
  backgroundColor: string;
  color: string;
} {
  const categoria = categoriaEvento(id);
  return {
    backgroundColor: categoria.color,
    color: textoLegible(categoria.color),
  };
}
