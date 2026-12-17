import { useEffect, useRef, useState } from "react";
import { Form, Link, useFetcher } from "react-router";
import { tagLabel } from "~/lib/constants";
import { money } from "~/lib/money";
import { productThumb } from "~/lib/product-images";

export type AdminProductRow = {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  tag: string | null;
  activo: boolean;
  imagen: string | null;
  imagenes: string[];
  _count: { variantes: number };
};

type Props = {
  products: AdminProductRow[];
};

function moveItem<T>(list: T[], from: number, to: number) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
    return list;
  }
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function AdminProductTable({ products }: Props) {
  const fetcher = useFetcher();
  const [items, setItems] = useState(products);
  const dragId = useRef<string | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    setItems(products);
  }, [products]);

  function persist(next: AdminProductRow[]) {
    const body = new FormData();
    body.set("intent", "reorder");
    body.set("ids", next.map((p) => p.id).join(","));
    fetcher.submit(body, { method: "post" });
  }

  function reorderTo(targetId: string) {
    const fromId = dragId.current;
    if (!fromId || fromId === targetId) return;
    setItems((prev) => {
      const from = prev.findIndex((p) => p.id === fromId);
      const to = prev.findIndex((p) => p.id === targetId);
      return moveItem(prev, from, to);
    });
  }

  function endDrag() {
    if (!dragId.current) return;
    dragId.current = null;
    persist(itemsRef.current);
  }

  function nudge(id: string, delta: number) {
    setItems((prev) => {
      const from = prev.findIndex((p) => p.id === id);
      const next = moveItem(prev, from, from + delta);
      persist(next);
      return next;
    });
  }

  return (
    <>
      <p className="field-hint" style={{ marginBottom: 14 }}>
        Arrastrá el ícono ⋮⋮ para cambiar el orden en la tienda. También podés
        usar las flechas.
      </p>
      <table className="admin-table">
        <thead>
          <tr>
            <th></th>
            <th></th>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Tag</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((p, index) => {
            const thumb = productThumb(p);
            return (
              <tr
                key={p.id}
                className={dragId.current === p.id ? "is-dragging" : undefined}
                onDragOver={(e) => {
                  e.preventDefault();
                  reorderTo(p.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  endDrag();
                }}
              >
                <td className="admin-order">
                  <button
                    type="button"
                    className="drag-handle"
                    draggable
                    aria-label={`Arrastrar ${p.nombre}`}
                    onDragStart={(e) => {
                      dragId.current = p.id;
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", p.id);
                    }}
                    onDragEnd={endDrag}
                  >
                    ⋮⋮
                  </button>
                  <div className="order-nudge">
                    <button
                      type="button"
                      className="ico"
                      disabled={index === 0 || fetcher.state !== "idle"}
                      aria-label={`Subir ${p.nombre}`}
                      onClick={() => nudge(p.id, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="ico"
                      disabled={index === items.length - 1 || fetcher.state !== "idle"}
                      aria-label={`Bajar ${p.nombre}`}
                      onClick={() => nudge(p.id, 1)}
                    >
                      ↓
                    </button>
                  </div>
                </td>
                <td>
                  {thumb ? (
                    <img className="admin-thumb" src={thumb} alt="" />
                  ) : (
                    <div
                      className="admin-thumb"
                      style={{ background: "var(--cream)" }}
                    />
                  )}
                </td>
                <td>
                  <strong style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
                    {p.nombre}
                  </strong>
                  {p._count.variantes > 0 ? (
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--mut)",
                        marginTop: 2,
                      }}
                    >
                      {p._count.variantes} variante
                      {p._count.variantes === 1 ? "" : "s"}
                    </div>
                  ) : null}
                </td>
                <td>{p.categoria}</td>
                <td>{money(p.precio)}</td>
                <td className={p.stock < 3 ? "stock-low" : undefined}>
                  {p.stock}
                </td>
                <td>{tagLabel(p.tag) || "—"}</td>
                <td>
                  {p.activo ? (
                    "Visible"
                  ) : (
                    <span className="badge-off">Oculto</span>
                  )}
                </td>
                <td>
                  <div className="admin-actions">
                    <Link
                      className="btn ghost"
                      to={`/panel/productos/${p.id}/editar`}
                    >
                      Editar
                    </Link>
                    <Form method="post" reloadDocument>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="intent" value="toggle" />
                      <button className="ico" type="submit">
                        {p.activo ? "Ocultar" : "Mostrar"}
                      </button>
                    </Form>
                    <Form
                      method="post"
                      reloadDocument
                      onSubmit={(e) => {
                        if (!confirm("¿Eliminar este producto?")) {
                          e.preventDefault();
                        }
                      }}
                    >
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="intent" value="delete" />
                      <button className="rm" type="submit">
                        Eliminar
                      </button>
                    </Form>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
