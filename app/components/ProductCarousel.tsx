import { useEffect, useState, type MouseEvent } from "react";
import { ProductImage } from "./ProductImage";

type Props = {
  imagenes: string[];
  nombre: string;
  categoria: string;
  toneIndex?: number;
  tag?: string | null;
};

export function ProductCarousel({
  imagenes,
  nombre,
  categoria,
  toneIndex = 0,
  tag,
}: Props) {
  const [index, setIndex] = useState(0);
  const total = imagenes.length;
  const current = total > 0 ? imagenes[Math.min(index, total - 1)] : null;
  const imagenesKey = imagenes.join("|");

  useEffect(() => {
    setIndex(0);
  }, [imagenesKey]);

  function prev(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIndex((i) => (i - 1 + total) % total);
  }

  function next(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIndex((i) => (i + 1) % total);
  }

  return (
    <div className="ph carousel">
      {tag ? <span className="tag">{tag}</span> : null}
      <ProductImage
        imagen={current}
        nombre={nombre}
        categoria={categoria}
        toneIndex={toneIndex}
      />
      {total > 1 ? (
        <>
          <button
            type="button"
            className="carousel-nav prev"
            aria-label="Foto anterior"
            onClick={prev}
          >
            ‹
          </button>
          <button
            type="button"
            className="carousel-nav next"
            aria-label="Foto siguiente"
            onClick={next}
          >
            ›
          </button>
          <div className="carousel-dots" aria-hidden>
            {imagenes.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`carousel-dot${i === index ? " on" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIndex(i);
                }}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
