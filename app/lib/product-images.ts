/** Normalize DB product image fields for UI (handles missing imagenes before migrate). */
export function productImages(product: {
  imagen?: string | null;
  imagenes?: string[] | null;
}): string[] {
  if (product.imagenes && product.imagenes.length > 0) {
    return product.imagenes;
  }
  if (product.imagen) return [product.imagen];
  return [];
}

export function productThumb(product: {
  imagen?: string | null;
  imagenes?: string[] | null;
}): string | null {
  return productImages(product)[0] ?? null;
}
