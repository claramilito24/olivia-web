import { CATEGORIAS, TAGS } from "./constants";
import { saveUploadedImage } from "./uploads.server";

export type ParsedProductInput = {
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  stock: number;
  tag: string | null;
  activo: boolean;
  imagen?: string | null;
};

export async function parseProductForm(
  formData: FormData,
  options?: { keepImagen?: string | null },
): Promise<{ data?: ParsedProductInput; error?: string }> {
  const nombre = String(formData.get("nombre") || "").trim();
  const descripcion = String(formData.get("descripcion") || "").trim();
  const precio = Number(formData.get("precio"));
  const stock = Number(formData.get("stock"));
  const categoria = String(formData.get("categoria") || "");
  const tagRaw = String(formData.get("tag") || "");
  const activo = formData.get("activo") === "1";
  const file = formData.get("imagen");

  if (!nombre) return { error: "El nombre es obligatorio." };
  if (!Number.isFinite(precio) || precio < 0) {
    return { error: "El precio no es válido." };
  }
  if (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
    return { error: "El stock debe ser un número entero mayor o igual a 0." };
  }
  if (!CATEGORIAS.includes(categoria as (typeof CATEGORIAS)[number])) {
    return { error: "Categoría inválida." };
  }

  const tag =
    tagRaw && TAGS.some((t) => t.value === tagRaw) ? tagRaw : null;

  let imagen = options?.keepImagen ?? null;
  try {
    const uploaded = await saveUploadedImage(
      file instanceof File ? file : null,
    );
    if (uploaded) imagen = uploaded;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error al subir la imagen." };
  }

  return {
    data: {
      nombre,
      descripcion,
      precio: Math.round(precio),
      categoria,
      stock,
      tag,
      activo,
      imagen,
    },
  };
}
