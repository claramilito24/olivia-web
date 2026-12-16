import type { ParsedVariantInput } from "./product-form.server";
import { db } from "./db.server";

export async function replaceProductVariants(
  productId: string,
  variantes: ParsedVariantInput[],
) {
  await db.productVariant.deleteMany({ where: { productId } });
  if (variantes.length === 0) return;

  await db.productVariant.createMany({
    data: variantes.map((v) => ({
      productId,
      nombre: v.nombre,
      stock: v.stock,
      precio: v.precio,
      imagen: v.imagen,
      orden: v.orden,
      activo: true,
    })),
  });
}
