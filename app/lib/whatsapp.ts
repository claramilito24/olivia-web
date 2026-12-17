import { MARCA } from "./constants";
import { money } from "./money";

export type CartLine = {
  nombre: string;
  precio: number;
  q: number;
};

export function buildWhatsAppUrl(
  phone: string,
  input: {
    cart: CartLine[];
    nombre: string;
    apellido: string;
    localidad: string;
    direccion: string;
    entrega: string;
  },
): string {
  const total = input.cart.reduce((s, i) => s + i.precio * i.q, 0);
  const lines = input.cart
    .map((i) => `• ${i.q} x ${i.nombre} — ${money(i.precio * i.q)}`)
    .join("\n");
  const msg =
    `¡Hola ${MARCA}! Quiero hacer un pedido:\n\n` +
    `${lines}\n\n` +
    `Total: ${money(total)}\n\n` +
    `Nombre: ${input.nombre} ${input.apellido}\n` +
    `Localidad: ${input.localidad}\n` +
    `Dirección: ${input.direccion}\n` +
    `Entrega: ${input.entrega}` +
    (input.entrega === "Envío a domicilio"
      ? "\nEnvíos en Rosario. El costo de envío queda a cargo del cliente y se coordina por WhatsApp."
      : "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export function whatsappContactUrl(phone?: string): string {
  return `https://wa.me/${phone || process.env.WHATSAPP || "5490000000000"}`;
}
