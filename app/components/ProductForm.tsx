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
  imagenes: string[];
  activo: boolean;
};

type Props = {
  defaults?: Partial<ProductFormValues>;
  error?: string | null;
  submitLabel: string;
};

export function ProductForm({ defaults = {}, error, submitLabel }: Props) {
  const existing =
    defaults.imagenes && defaults.imagenes.length > 0
      ? defaults.imagenes
      : defaults.imagen
        ? [defaults.imagen]
        : [];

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

      <label htmlFor="imagenes">Fotos</label>
      <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--mut)" }}>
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
