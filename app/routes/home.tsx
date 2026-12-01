import { useCallback, useMemo, useRef, useState } from "react";
import type { Route } from "./+types/home";
import { BrandLogo } from "~/components/BrandLogo";
import { CartDrawer } from "~/components/CartDrawer";
import { ProductCard, type ProductCardData } from "~/components/ProductCard";
import { ProductImage } from "~/components/ProductImage";
import { Toast } from "~/components/Toast";
import { useCart } from "~/lib/cart";
import { CATEGORIAS } from "~/lib/constants";
import { db } from "~/lib/db.server";
import { whatsappContactUrl } from "~/lib/whatsapp";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "OLIVIA · Accesorios hechos a mano" },
    {
      name: "description",
      content:
        "OLIVIA crea collares, pulseras y sujetadores de lentes hechos a mano.",
    },
  ];
}

export async function loader({}: Route.LoaderArgs) {
  const products = await db.product.findMany({
    where: { activo: true },
    orderBy: { createdAt: "desc" },
  });

  return {
    products,
    whatsapp: process.env.WHATSAPP || "5490000000000",
    waLink: whatsappContactUrl(),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { products, whatsapp, waLink } = loaderData;
  const { count, add } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("Todos");
  const [toastMsg, setToastMsg] = useState("");
  const [toastOn, setToastOn] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastOn(false), 1600);
  }, []);

  const featured = useMemo(
    () => products.filter((p) => p.tag === "destacado"),
    [products],
  );

  const catalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = cat === "Todos" || p.categoria === cat;
      const qOk =
        !q ||
        `${p.nombre} ${p.categoria} ${p.descripcion}`.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, query, cat]);

  function handleAdd(product: ProductCardData) {
    add(
      {
        id: product.id,
        nombre: product.nombre,
        precio: product.precio,
        stock: product.stock,
        categoria: product.categoria,
        imagen: product.imagen,
      },
      toast,
    );
  }

  function goCategory(c: string) {
    setCat(c);
    setQuery("");
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <header>
        <div className="wrap bar">
          <BrandLogo href="#top" />
          <nav>
            <a href="#categorias">Categorías</a>
            <a href="#destacados">Destacados</a>
            <a href="#catalogo">Catálogo</a>
            <a href="#contacto">Contacto</a>
          </nav>
          <button
            className="ico"
            type="button"
            aria-label="Abrir carrito"
            onClick={() => setCartOpen(true)}
          >
            Carrito <span className="cnt">{count}</span>
          </button>
        </div>
      </header>

      <main id="top">
        <div className="wrap hero">
          <div>
            <div className="eyebrow">Hecho a mano · Edición artesanal</div>
            <h1>Pequeños detalles que se quedan con vos</h1>
            <p>
              OLIVIA crea collares, pulseras y sujetadores de lentes hechos a
              mano, pensados para acompañar tu día con delicadeza.
            </p>
            <a className="btn" href="#catalogo">
              Ver catálogo
            </a>
          </div>
          <div className="ph">
            <ProductImage categoria="Collares" hidePlaceholderLabel />
          </div>
        </div>

        <section id="categorias" className="band">
          <div className="wrap">
            <div className="head">
              <div>
                <span>Explorá</span>
                <h2>Categorías</h2>
              </div>
            </div>
            <div className="cats">
              {CATEGORIAS.map((c) => (
                <button
                  key={c}
                  className="cat"
                  type="button"
                  onClick={() => goCategory(c)}
                >
                  <div className="ph">
                    <ProductImage categoria={c} hidePlaceholderLabel />
                  </div>
                  <b>{c}</b>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="destacados">
          <div className="wrap">
            <div className="head">
              <div>
                <span>Selección OLIVIA</span>
                <h2>Destacados</h2>
              </div>
            </div>
            <div className="grid">
              {featured.length ? (
                featured.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    toneIndex={i}
                    onAdd={handleAdd}
                  />
                ))
              ) : (
                <p className="empty">Todavía no hay productos destacados.</p>
              )}
            </div>
          </div>
        </section>

        <section id="catalogo" className="band">
          <div className="wrap">
            <div className="head">
              <div>
                <span>Todo OLIVIA</span>
                <h2>Catálogo</h2>
              </div>
            </div>
            <div className="tools">
              <input
                className="search"
                type="search"
                placeholder="Buscar por nombre o categoría…"
                aria-label="Buscar productos"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCat("Todos");
                }}
              />
              <div className="chips">
                {["Todos", ...CATEGORIAS].map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`chip${c === cat ? " on" : ""}`}
                    onClick={() => setCat(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid">
              {catalog.length ? (
                catalog.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    toneIndex={i}
                    onAdd={handleAdd}
                  />
                ))
              ) : (
                <p className="empty">
                  No encontramos productos con esa búsqueda.
                </p>
              )}
            </div>
            <p className="note">
              Los pedidos se confirman por WhatsApp. El stock se actualiza desde
              el panel de administración.
            </p>
          </div>
        </section>
      </main>

      <footer id="contacto">
        <div className="wrap">
          <BrandLogo size="lg" />
          Accesorios hechos a mano · Pedidos por WhatsApp
          <br />
          <a href={waLink}>Escribinos por WhatsApp</a>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        toast={toast}
        whatsapp={whatsapp}
      />
      <Toast message={toastMsg} visible={toastOn} />
    </>
  );
}
