import { Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/admin.productos.$id.editar";
import { ProductForm } from "~/components/ProductForm";
import { db } from "~/lib/db.server";
import { parseProductForm } from "~/lib/product-form.server";
import { productImages } from "~/lib/product-images";
import { replaceProductVariants } from "~/lib/product-variants.server";
import { requireAdmin } from "~/lib/session.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Editar producto · Admin OLIVIA" }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  await requireAdmin(request);
  const product = await db.product.findUnique({
    where: { id: params.id },
    include: {
      variantes: { orderBy: { orden: "asc" } },
    },
  });
  if (!product) {
    throw new Response("Producto no encontrado", { status: 404 });
  }
  return { product };
}

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const existing = await db.product.findUnique({ where: { id: params.id } });
  if (!existing) {
    throw new Response("Producto no encontrado", { status: 404 });
  }

  const formData = await request.formData();
  const keepImagenes = productImages(existing);
  const parsed = await parseProductForm(formData, { keepImagenes });
  if (parsed.error || !parsed.data) {
    return { error: parsed.error || "No se pudo guardar." };
  }

  const { variantes, ...productData } = parsed.data;
  await db.product.update({
    where: { id: params.id },
    data: productData,
  });
  await replaceProductVariants(params.id, variantes);
  return redirect("/panel");
}

export default function EditarProducto({ loaderData }: Route.ComponentProps) {
  const { product } = loaderData;
  const data = useActionData<typeof action>();
  const defaults = {
    ...product,
    imagenes: productImages(product),
    variantes: product.variantes.map((v) => ({
      nombre: v.nombre,
      stock: v.stock,
      precio: v.precio,
      imagen: v.imagen,
    })),
  };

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
          <h2 style={{ fontSize: 32 }}>Editar producto</h2>
        </div>
      </div>
      <ProductForm
        defaults={defaults}
        error={data?.error}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}
