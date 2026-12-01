export const CATEGORIAS = ["Collares", "Pulseras", "Accesorios"] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export const TAGS = [
  { value: "novedad", label: "Novedad" },
  { value: "destacado", label: "Destacado" },
  { value: "mas_elegido", label: "Más elegido" },
] as const;

export type TagValue = (typeof TAGS)[number]["value"];

export function tagLabel(tag: string | null | undefined): string | null {
  if (!tag) return null;
  const found = TAGS.find((t) => t.value === tag);
  return found?.label ?? tag;
}

export const MARCA = "OLIVIA";
