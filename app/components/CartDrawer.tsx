import { useEffect, useState } from "react";
import { useCart } from "~/lib/cart";
import { money } from "~/lib/money";
import { buildWhatsAppUrl } from "~/lib/whatsapp";
import { ProductImage } from "./ProductImage";

type Props = {
  open: boolean;
  onClose: () => void;
  toast: (msg: string) => void;
  whatsapp: string;
};

export function CartDrawer({ open, onClose, toast, whatsapp }: Props) {
  const { cart, total, setQty, remove, clear } = useCart();
  const [step, setStep] = useState(0);
  const [entrega, setEntrega] = useState("Envío a domicilio");
  const [fields, setFields] = useState({
    nombre: "",
    apellido: "",
    localidad: "",
    direccion: "",
  });
  const [bad, setBad] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) setStep(0);
  }, [open]);

  function send() {
    const nextBad: Record<string, boolean> = {};
    let ok = true;
    for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
      const empty = !fields[key].trim();
      nextBad[key] = empty;
      if (empty) ok = false;
    }
    setBad(nextBad);
    if (!ok) {
      toast("Completá todos los datos");
      return;
    }

    const url = buildWhatsAppUrl(whatsapp, {
      cart,
      ...fields,
      entrega,
    });
    window.open(url, "_blank");
    clear();
    onClose();
    toast("Te redirigimos a WhatsApp");
  }

  return (
    <>
      <div className={`ov${open ? " on" : ""}`} onClick={onClose} />
      <aside className={`drawer${open ? " on" : ""}`} aria-label="Carrito">
        <div className="dh">
          <h2>{step ? "Tus datos" : "Tu pedido"}</h2>
          <button className="ico" type="button" onClick={onClose} aria-label="Cerrar">
            Cerrar ✕
          </button>
        </div>
        <div className="db">
          <div className={step === 1 ? "hid" : undefined}>
            {cart.length === 0 ? (
              <p style={{ color: "var(--mut)", padding: "24px 0" }}>
                Tu carrito está vacío.
              </p>
            ) : (
              cart.map((i) => (
                <div className="it" key={i.id}>
                  <div className="ph">
                    <ProductImage
                      imagen={i.imagen}
                      nombre={i.nombre}
                      categoria={i.categoria}
                      hidePlaceholderLabel
                    />
                  </div>
                  <div>
                    <b>{i.nombre}</b>
                    <span className="price" style={{ fontSize: 16 }}>
                      {money(i.precio)}
                    </span>
                    <div className="qty">
                      <button
                        type="button"
                        aria-label="Quitar uno"
                        onClick={() => setQty(i.id, -1)}
                      >
                        −
                      </button>
                      <span>{i.q}</span>
                      <button
                        type="button"
                        aria-label="Sumar uno"
                        onClick={() => setQty(i.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button className="rm" type="button" onClick={() => remove(i.id)}>
                    Quitar
                  </button>
                </div>
              ))
            )}
          </div>

          <form
            className={step === 0 ? "hid" : undefined}
            onSubmit={(e) => e.preventDefault()}
            noValidate
          >
            {(
              [
                ["nombre", "Nombre"],
                ["apellido", "Apellido"],
                ["localidad", "Localidad"],
                ["direccion", "Dirección"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label htmlFor={key}>{label}</label>
                <input
                  className={`f${bad[key] ? " bad" : ""}`}
                  id={key}
                  value={fields[key]}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, [key]: e.target.value }))
                  }
                  autoComplete={
                    key === "nombre"
                      ? "given-name"
                      : key === "apellido"
                        ? "family-name"
                        : key === "localidad"
                          ? "address-level2"
                          : "street-address"
                  }
                />
              </div>
            ))}
            <label>Método de entrega</label>
            <div className="opts">
              {["Envío a domicilio", "Retiro en persona"].map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`opt${entrega === v ? " on" : ""}`}
                  onClick={() => setEntrega(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            {entrega === "Envío a domicilio" ? (
              <div className="ship-note" role="status">
                <strong>Envíos en Rosario</strong>
                <p>
                  Coordinamos el envío por WhatsApp después de confirmar la
                  compra. El costo del envío queda a cargo del cliente.
                </p>
              </div>
            ) : (
              <div className="ship-note" role="status">
                <strong>Retiro en persona</strong>
                <p>
                  Coordinamos el día y el lugar por WhatsApp después de
                  confirmar la compra.
                </p>
              </div>
            )}
          </form>
        </div>
        <div className="df">
          <div className="tot">
            <span>Subtotal</span>
            <span>{money(total)}</span>
          </div>
          <div className="tot big">
            <span>Total</span>
            <span>{money(total)}</span>
          </div>
          <button
            className="btn"
            style={{ width: "100%", marginTop: 10 }}
            type="button"
            disabled={!cart.length}
            onClick={() => (step ? send() : setStep(1))}
          >
            {step ? "Enviar pedido por WhatsApp" : "Continuar"}
          </button>
          {step ? (
            <button
              className="rm"
              style={{ marginTop: 10 }}
              type="button"
              onClick={() => setStep(0)}
            >
              ← Volver al carrito
            </button>
          ) : null}
        </div>
      </aside>
    </>
  );
}
