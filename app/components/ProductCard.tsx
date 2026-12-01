import { tagLabel } from "~/lib/constants";
import { money } from "~/lib/money";
import { ProductImage } from "./ProductImage";

export type ProductCardData = {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  stock: number;
  tag: string | null;
  imagen: string | null;
};

type Props = {
  product: ProductCardData;
  onAdd: (product: ProductCardData) => void;
  toneIndex?: number;
};

export function ProductCard({ product, onAdd, toneIndex = 0 }: Props) {
  const label = tagLabel(product.tag);
  const sinStock = product.stock < 1;

  return (
    <article className="card">
      <div className="ph">
        {label ? <span className="tag">{label}</span> : null}
        <ProductImage
          imagen={product.imagen}
          nombre={product.nombre}
          categoria={product.categoria}
          toneIndex={toneIndex}
        />
      </div>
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
