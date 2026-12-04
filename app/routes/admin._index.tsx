import { Form, Link, redirect } from "react-router";
import type { Route } from "./+types/admin._index";
import { tagLabel } from "~/lib/constants";
import { db } from "~/lib/db.server";
import { money } from "~/lib/money";
import { productThumb } from "~/lib/product-images";
import { requireAdmin } from "~/lib/session.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Productos · Admin OLIVIA" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const products = await db.product.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { variantes: true } },
    },
  });
  return { products };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const intent = String(formData.get("intent") || "");
  const id = String(formData.get("id") || "");

  if (!id) return { error: "Producto inválido." };

  if (intent === "delete") {
    await db.product.delete({ where: { id } });
  } else if (intent === "toggle") {
    const product = await db.product.findUnique({ where: { id } });
    if (product) {
      await db.product.update({
        where: { id },
        data: { activo: !product.activo },
      });
    }
  }

  return redirect("/panel");
}

export default function AdminIndex({ loaderData }: Route.ComponentProps) {
  const { products } = loaderData;

  return (
    <div style={{ paddingBottom: 64 }}>
      <div className="head" style={{ marginBottom: 18 }}>
        <div>
          <span>Catálogo</span>
          <h2 style={{ fontSize: 32 }}>Productos</h2>
        </div>
        <p style={{ color: "var(--mut)", margin: 0 }}>
          {products.length} publicación{products.length === 1 ? "" : "es"}
        </p>
      </div>

      {products.length === 0 ? (
        <p className="empty">
          Todavía no hay productos.{" "}
          <Link to="/panel/productos/nuevo">Creá el primero</Link>.
        </p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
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
            {products.map((p) => {
              const thumb = productThumb(p);
              return (
              <tr key={p.id}>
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
                    <div style={{ fontSize: 12, color: "var(--mut)", marginTop: 2 }}>
                      {p._count.variantes} variante
                      {p._count.variantes === 1 ? "" : "s"}
                    </div>
                  ) : null}
                </td>
                <td>{p.categoria}</td>
                <td>{money(p.precio)}</td>
                <td className={p.stock < 3 ? "stock-low" : undefined}>{p.stock}</td>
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
                    <Link className="btn ghost" to={`/panel/productos/${p.id}/editar`}>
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
      )}
    </div>
  );
}
