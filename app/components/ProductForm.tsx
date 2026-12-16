import { useState } from "react";
import { Form } from "react-router";
import { CATEGORIAS, TAGS } from "~/lib/constants";

export type ProductFormVariant = {
  nombre: string;
  stock: number;
  precio: number | null;
  imagen: string | null;
};

export type ProductFormValues = {
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  stock: number;
  tag: string | null;
  imagen: string | null;
  imagenes: string[];
  activo: boolean;
  variantes: ProductFormVariant[];
};

type Props = {
  defaults?: Partial<ProductFormValues>;
  error?: string | null;
  submitLabel: string;
};

type DraftVariant = {
  key: string;
  nombre: string;
  stock: string;
  precio: string;
  imagen: string;
  quitarImagen: boolean;
};

function toDraft(variantes: ProductFormVariant[] | undefined): DraftVariant[] {
  if (!variantes?.length) return [];
  return variantes.map((v, i) => ({
    key: `v-${i}-${v.nombre}`,
    nombre: v.nombre,
    stock: String(v.stock),
    precio: v.precio == null ? "" : String(v.precio),
    imagen: v.imagen ?? "",
    quitarImagen: false,
  }));
}

export function ProductForm({ defaults = {}, error, submitLabel }: Props) {
  const existing =
    defaults.imagenes && defaults.imagenes.length > 0
      ? defaults.imagenes
      : defaults.imagen
        ? [defaults.imagen]
        : [];

  const [variantes, setVariantes] = useState<DraftVariant[]>(() =>
    toDraft(defaults.variantes),
  );

  const hasVariantes = variantes.length > 0;

  function addVariante() {
    setVariantes((prev) => [
      ...prev,
      {
        key: `new-${Date.now()}-${prev.length}`,
        nombre: "",
        stock: "0",
        precio: "",
        imagen: "",
        quitarImagen: false,
      },
    ]);
  }

  function updateVariante(
    key: string,
    field: "nombre" | "stock" | "precio",
    value: string,
  ) {
    setVariantes((prev) =>
      prev.map((v) => (v.key === key ? { ...v, [field]: value } : v)),
    );
  }

  function toggleQuitarImagen(key: string, checked: boolean) {
    setVariantes((prev) =>
      prev.map((v) => (v.key === key ? { ...v, quitarImagen: checked } : v)),
    );
  }

  function removeVariante(key: string) {
    setVariantes((prev) => prev.filter((v) => v.key !== key));
  }

  return (
    <Form
      method="post"
      encType="multipart/form-data"
      className="admin-form"
      reloadDocument
    >
      {error ? <div className="flash err">{error}</div> : null}

      <label htmlFor="nombre">Nombre</label>
      <input
        className="f"
        id="nombre"
        name="nombre"
        required
        defaultValue={defaults.nombre ?? ""}
      />

      <label htmlFor="descripcion">Descripción</label>
      <textarea
        className="f"
        id="descripcion"
        name="descripcion"
        defaultValue={defaults.descripcion ?? ""}
      />

      <div className="row2">
        <div>
          <label htmlFor="precio">Precio (ARS)</label>
          <input
            className="f"
            id="precio"
            name="precio"
            type="number"
            min={0}
            step={1}
            required
            defaultValue={defaults.precio ?? ""}
          />
        </div>
        <div>
          <label htmlFor="stock">
            Stock{hasVariantes ? " (suma de variantes)" : ""}
          </label>
          {hasVariantes ? (
            <>
              <input
                type="hidden"
                name="stock"
                value={String(
                  variantes.reduce((s, v) => s + (Number(v.stock) || 0), 0),
                )}
              />
              <input
                className="f"
                id="stock"
                type="number"
                readOnly
                value={String(
                  variantes.reduce((s, v) => s + (Number(v.stock) || 0), 0),
                )}
              />
              <p className="field-hint">
                Con variantes, el stock se define en cada opción abajo.
              </p>
            </>
          ) : (
            <input
              className="f"
              id="stock"
              name="stock"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={defaults.stock ?? 0}
            />
          )}
        </div>
      </div>

      <div className="row2">
        <div>
          <label htmlFor="categoria">Categoría</label>
          <select
            className="f"
            id="categoria"
            name="categoria"
            defaultValue={defaults.categoria ?? CATEGORIAS[0]}
          >
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tag">Etiqueta en imagen</label>
          <select
            className="f"
            id="tag"
            name="tag"
            defaultValue={defaults.tag ?? ""}
          >
            <option value="">Ninguna</option>
            {TAGS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="variants-block">
        <div className="variants-head">
          <div>
            <label>Variantes</label>
            <p className="field-hint" style={{ marginTop: 4 }}>
              Opcional. Nombre libre (Rojo, Beige, Dorado…). Podés asignar una
              foto a cada variante; si no hay, se usan las fotos del producto.
            </p>
          </div>
          <button className="ico" type="button" onClick={addVariante}>
            + Agregar
          </button>
        </div>

        {variantes.length === 0 ? (
          <p className="field-hint">Todavía no hay variantes.</p>
        ) : (
          <div className="variants-list">
            {variantes.map((v, index) => (
              <div className="variant-row" key={v.key}>
                <div>
                  <label htmlFor={`variant_nombre_${v.key}`}>
                    Nombre {index + 1}
                  </label>
                  <input
                    className="f"
                    id={`variant_nombre_${v.key}`}
                    name="variant_nombre"
                    placeholder="Ej. Dorado"
                    value={v.nombre}
                    onChange={(e) =>
                      updateVariante(v.key, "nombre", e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <label htmlFor={`variant_stock_${v.key}`}>Stock</label>
                  <input
                    className="f"
                    id={`variant_stock_${v.key}`}
                    name="variant_stock"
                    type="number"
                    min={0}
                    step={1}
                    value={v.stock}
                    onChange={(e) =>
                      updateVariante(v.key, "stock", e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <label htmlFor={`variant_precio_${v.key}`}>
                    Precio (vacío = base)
                  </label>
                  <input
                    className="f"
                    id={`variant_precio_${v.key}`}
                    name="variant_precio"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="Opcional"
                    value={v.precio}
                    onChange={(e) =>
                      updateVariante(v.key, "precio", e.target.value)
                    }
                  />
                </div>
                <button
                  className="rm"
                  type="button"
                  onClick={() => removeVariante(v.key)}
                  aria-label={`Quitar variante ${v.nombre || index + 1}`}
                >
                  Quitar
                </button>
                <div className="variant-photo">
                  <label htmlFor={`variant_imagen_${v.key}`}>Foto</label>
                  <input
                    type="hidden"
                    name="variant_imagen_keep"
                    value={v.quitarImagen ? "" : v.imagen}
                  />
                  {v.imagen && !v.quitarImagen ? (
                    <img src={v.imagen} alt="" />
                  ) : (
                    <div className="variant-photo-empty">Sin foto</div>
                  )}
                  <input
                    className="f"
                    id={`variant_imagen_${v.key}`}
                    name={`variant_imagen_${index}`}
                    type="file"
                    accept="image/*"
                  />
                  {v.imagen ? (
                    <label className="variant-photo-remove">
                      <input
                        type="checkbox"
                        name="variant_quitar_imagen"
                        value={String(index)}
                        checked={v.quitarImagen}
                        onChange={(e) =>
                          toggleQuitarImagen(v.key, e.target.checked)
                        }
                      />
                      Quitar foto
                    </label>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <label htmlFor="imagenes">Fotos</label>
      <p className="field-hint">
        Podés subir varias. La primera es la principal del carrito.
      </p>
      {existing.length > 0 ? (
        <div className="admin-photos">
          {existing.map((url) => (
            <label key={url} className="admin-photo">
              <img src={url} alt="" />
              <span>
                <input type="checkbox" name="quitar" value={url} /> Quitar
              </span>
            </label>
          ))}
        </div>
      ) : null}
      <input
        className="f"
        id="imagenes"
        name="imagenes"
        type="file"
        accept="image/*"
        multiple
      />

      <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 18 }}>
        <input
          type="checkbox"
          name="activo"
          value="1"
          defaultChecked={defaults.activo ?? true}
        />
        <span style={{ letterSpacing: 0, textTransform: "none", color: "var(--ink)" }}>
          Visible en la tienda
        </span>
      </label>

      <button className="btn" type="submit" style={{ marginTop: 24 }}>
        {submitLabel}
      </button>
    </Form>
  );
}
