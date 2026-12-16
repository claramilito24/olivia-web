import { CATEGORIAS, TAGS } from "./constants";
import { saveUploadedImage, saveUploadedImages } from "./uploads.server";

export type ParsedVariantInput = {
  nombre: string;
  stock: number;
  precio: number | null;
  imagen: string | null;
  orden: number;
};

export type ParsedProductInput = {
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  stock: number;
  tag: string | null;
  activo: boolean;
  imagen: string | null;
  imagenes: string[];
  variantes: ParsedVariantInput[];
};

function collectFiles(formData: FormData, key: string): File[] {
  return formData
    .getAll(key)
    .filter((v): v is File => v instanceof File && v.size > 0);
}

export async function parseVariantsFromForm(
  formData: FormData,
): Promise<{ variantes?: ParsedVariantInput[]; error?: string }> {
  const nombres = formData.getAll("variant_nombre").map((v) => String(v).trim());
  const stocks = formData.getAll("variant_stock").map((v) => String(v).trim());
  const precios = formData.getAll("variant_precio").map((v) => String(v).trim());
  const keeps = formData
    .getAll("variant_imagen_keep")
    .map((v) => String(v).trim());
  const quitar = new Set(
    formData.getAll("variant_quitar_imagen").map((v) => String(v)),
  );

  const max = Math.max(nombres.length, stocks.length, precios.length);
  const variantes: ParsedVariantInput[] = [];

  for (let i = 0; i < max; i++) {
    const nombre = nombres[i] || "";
    if (!nombre) continue;

    const stockRaw = stocks[i] ?? "0";
    const stock = Number(stockRaw);
    if (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
      return {
        error: `Stock inválido en la variante "${nombre}".`,
      };
    }

    const precioRaw = precios[i] ?? "";
    let precio: number | null = null;
    if (precioRaw !== "") {
      const n = Number(precioRaw);
      if (!Number.isFinite(n) || n < 0) {
        return {
          error: `Precio inválido en la variante "${nombre}".`,
        };
      }
      precio = Math.round(n);
    }

    let imagen = keeps[i] || null;
    if (quitar.has(String(i))) imagen = null;

    const file = formData.get(`variant_imagen_${i}`);
    if (file instanceof File && file.size > 0) {
      try {
        imagen = (await saveUploadedImage(file)) ?? imagen;
      } catch (e) {
        return {
          error:
            e instanceof Error
              ? `Variante "${nombre}": ${e.message}`
              : `Error al subir la foto de "${nombre}".`,
        };
      }
    }

    variantes.push({
      nombre,
      stock,
      precio,
      imagen,
      orden: variantes.length,
    });
  }

  return { variantes };
}

export async function parseProductForm(
  formData: FormData,
  options?: { keepImagenes?: string[] },
): Promise<{ data?: ParsedProductInput; error?: string }> {
  const nombre = String(formData.get("nombre") || "").trim();
  const descripcion = String(formData.get("descripcion") || "").trim();
  const precio = Number(formData.get("precio"));
  const stock = Number(formData.get("stock"));
  const categoria = String(formData.get("categoria") || "");
  const tagRaw = String(formData.get("tag") || "");
  const activo = formData.get("activo") === "1";
  const quitar = new Set(
    formData.getAll("quitar").map((v) => String(v)).filter(Boolean),
  );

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

  const variantsParsed = await parseVariantsFromForm(formData);
  if (variantsParsed.error) return { error: variantsParsed.error };
  const variantes = variantsParsed.variantes ?? [];

  const kept = (options?.keepImagenes ?? []).filter((url) => !quitar.has(url));

  let uploaded: string[] = [];
  try {
    uploaded = await saveUploadedImages(collectFiles(formData, "imagenes"));
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error al subir la imagen." };
  }

  const imagenes = [...kept, ...uploaded];
  const imagen = imagenes[0] ?? null;

  const stockFinal =
    variantes.length > 0
      ? variantes.reduce((sum, v) => sum + v.stock, 0)
      : stock;

  return {
    data: {
      nombre,
      descripcion,
      precio: Math.round(precio),
      categoria,
      stock: stockFinal,
      tag,
      activo,
      imagen,
      imagenes,
      variantes,
    },
  };
}
