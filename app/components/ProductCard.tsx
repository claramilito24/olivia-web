import { money } from "~/lib/money";
import { tagLabel } from "~/lib/constants";
import { ProductCarousel } from "./ProductCarousel";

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
};

type Props = {
  product: ProductCardData;
  onAdd: (product: ProductCardData) => void;
  toneIndex?: number;
};

export function ProductCard({ product, onAdd, toneIndex = 0 }: Props) {
  const label = tagLabel(product.tag);
  const sinStock = product.stock < 1;
  const imagenes =
    product.imagenes?.length > 0
      ? product.imagenes
      : product.imagen
        ? [product.imagen]
        : [];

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
      <div className="row">
        <span className="price">{money(product.precio)}</span>
        <button
          className="add"
          type="button"
          disabled={sinStock}
          onClick={() => onAdd(product)}
        >
          {sinStock ? "Sin stock" : "Agregar"}
        </button>
      </div>
    </article>
  );
}
