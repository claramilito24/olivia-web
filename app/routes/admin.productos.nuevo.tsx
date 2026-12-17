import { Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/admin.productos.nuevo";
import { ProductForm } from "~/components/ProductForm";
import { db } from "~/lib/db.server";
import { parseProductForm } from "~/lib/product-form.server";
import { replaceProductVariants } from "~/lib/product-variants.server";
import { requireAdmin } from "~/lib/session.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Nuevo producto · Admin OLIVIA" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const parsed = await parseProductForm(formData);
  if (parsed.error || !parsed.data) {
    return { error: parsed.error || "No se pudo guardar." };
  }

  const { variantes, ...productData } = parsed.data;
  await db.product.updateMany({ data: { orden: { increment: 1 } } });
  const product = await db.product.create({
    data: { ...productData, orden: 0 },
  });
  await replaceProductVariants(product.id, variantes);
  return redirect("/panel");
}

export default function NuevoProducto() {
  const data = useActionData<typeof action>();

  return (
    <div style={{ paddingBottom: 64 }}>
      <p style={{ marginBottom: 8 }}>
        <Link to="/panel" style={{ color: "var(--mut)" }}>
          ← Volver
        </Link>
      </p>
      <div className="head">
        <div>
          <span>Catálogo</span>
          <h2 style={{ fontSize: 32 }}>Nuevo producto</h2>
        </div>
      </div>
      <ProductForm error={data?.error} submitLabel="Crear producto" />
    </div>
  );
}
