import { Form } from "react-router";
import { CATEGORIAS, TAGS } from "~/lib/constants";

export type ProductFormValues = {
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  stock: number;
  tag: string | null;
  imagen: string | null;
  activo: boolean;
};

type Props = {
  defaults?: Partial<ProductFormValues>;
  error?: string | null;
  submitLabel: string;
};

export function ProductForm({ defaults = {}, error, submitLabel }: Props) {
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
          <label htmlFor="stock">Stock</label>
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

      <label htmlFor="imagen">Foto</label>
      {defaults.imagen ? (
        <p style={{ margin: "0 0 8px", fontSize: 14, color: "var(--mut)" }}>
          Actual:{" "}
          <a href={defaults.imagen} target="_blank" rel="noreferrer">
            ver imagen
          </a>
        </p>
      ) : null}
      <input className="f" id="imagen" name="imagen" type="file" accept="image/*" />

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
