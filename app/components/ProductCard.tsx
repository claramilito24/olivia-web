import { useMemo, useState } from "react";
import type { CartItem } from "~/lib/cart";
import { money } from "~/lib/money";
import { tagLabel } from "~/lib/constants";
import { ProductCarousel } from "./ProductCarousel";

export type ProductVariantData = {
  id: string;
  nombre: string;
  precio: number | null;
  stock: number;
  imagen: string | null;
};

export type ProductCardData = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  stock: number;
  tag: string | null;
  imagen: string | null;
  imagenes: string[];
  variantes: ProductVariantData[];
};

type Props = {
  product: ProductCardData;
  onAdd: (item: Omit<CartItem, "q">) => void;
  toneIndex?: number;
};

export function ProductCard({ product, onAdd, toneIndex = 0 }: Props) {
  const label = tagLabel(product.tag);
  const productImagenes =
    product.imagenes?.length > 0
      ? product.imagenes
      : product.imagen
        ? [product.imagen]
        : [];

  const variantes = product.variantes ?? [];
  const hasVariantes = variantes.length > 0;

  const initialVariantId = useMemo(() => {
    if (!hasVariantes) return "";
    const withStock = variantes.find((v) => v.stock > 0);
    return (withStock ?? variantes[0]).id;
  }, [hasVariantes, variantes]);

  const [variantId, setVariantId] = useState(initialVariantId);

  const selected = hasVariantes
    ? variantes.find((v) => v.id === variantId) ?? variantes[0]
    : null;

  const precio = selected?.precio ?? product.precio;
  const stock = selected ? selected.stock : product.stock;
  const sinStock = stock < 1;
  const imagenes = selected?.imagen
    ? [selected.imagen, ...productImagenes.filter((url) => url !== selected.imagen)]
    : productImagenes;

  function handleAdd() {
    if (hasVariantes && !selected) return;
    onAdd({
      id: selected ? selected.id : product.id,
      nombre: selected
        ? `${product.nombre} — ${selected.nombre}`
        : product.nombre,
      precio,
      stock,
      categoria: product.categoria,
      imagen: imagenes[0] ?? product.imagen ?? null,
    });
  }

  return (
    <article className="card">
      <ProductCarousel
        imagenes={imagenes}
        nombre={product.nombre}
        categoria={product.categoria}
        toneIndex={toneIndex}
        tag={label}
      />
      <h3>{product.nombre}</h3>
      <p>{product.descripcion}</p>
      {hasVariantes ? (
        <label className="variant-pick">
          <span className="sr-only">Opción</span>
          <select
            className="f variant-select"
            value={selected?.id ?? ""}
            onChange={(e) => setVariantId(e.target.value)}
            aria-label={`Opción de ${product.nombre}`}
          >
            {variantes.map((v) => (
              <option key={v.id} value={v.id} disabled={v.stock < 1}>
                {v.nombre}
                {v.stock < 1 ? " (sin stock)" : ""}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <div className="row">
        <span className="price">{money(precio)}</span>
        <button
          className="add"
          type="button"
          disabled={sinStock}
          onClick={handleAdd}
        >
          {sinStock ? "Sin stock" : "Agregar"}
        </button>
      </div>
    </article>
  );
}
