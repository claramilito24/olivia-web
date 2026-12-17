import { Link, redirect } from "react-router";
import type { Route } from "./+types/admin._index";
import { AdminProductTable } from "~/components/AdminProductTable";
import { db } from "~/lib/db.server";
import { requireAdmin } from "~/lib/session.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Productos · Admin OLIVIA" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const products = await db.product.findMany({
    orderBy: [{ orden: "asc" }, { createdAt: "desc" }],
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

  if (intent === "reorder") {
    const ids = String(formData.get("ids") || "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    if (ids.length === 0) return { error: "Orden inválido." };

    await db.$transaction(
      ids.map((id, orden) =>
        db.product.update({
          where: { id },
          data: { orden },
        }),
      ),
    );
    return { ok: true };
  }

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
        <AdminProductTable products={products} />
      )}
    </div>
  );
}
