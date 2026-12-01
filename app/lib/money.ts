export function money(n: number): string {
  return "$" + new Intl.NumberFormat("es-AR").format(n);
}
